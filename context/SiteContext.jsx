"use client";
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  doc,
  getDoc,
  setDoc,
  runTransaction,
  arrayUnion,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/firebase/config';
import { DEFAULT_SITE_DATA, mergeSiteData } from '@/lib/defaultSiteData';

const SiteContext = createContext(undefined);

const SESSION_CACHE_KEY = 'supercampo_public_cache_v1';
const LOCAL_DEMO_PUBLIC_KEY = 'supercampo_demo_public_v1';
const LOCAL_DEMO_ORDERS_KEY = 'supercampo_demo_orders_v1';
const LOCAL_DEMO_INQUIRIES_KEY = 'supercampo_demo_inquiries_v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos en cliente para evitar lecturas repetidas

async function triggerServerRevalidation() {
  try {
    await fetch('/api/revalidate', { method: 'POST' });
  } catch {
    // Silencioso en entornos sin servidor activo
  }
}

export function SiteProvider({
  children,
  initialSiteData = DEFAULT_SITE_DATA,
  initialFromFirestore = false,
}) {
  const [siteData, setSiteData] = useState(() => mergeSiteData(initialSiteData));
  const [loading, setLoading] = useState(!initialFromFirestore && isFirebaseConfigured);

  const writeSessionCache = useCallback((data) => {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(
        SESSION_CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), data })
      );
    } catch {
      // Ignorar si sessionStorage está lleno o bloqueado
    }
  }, []);

  // Carga inicial optimizada:
  // 1) Si SSR ya entregó el documento desde Firestore, se guarda en sessionStorage (0 lecturas extra en cliente).
  // 2) Si no, revisa sessionStorage con TTL de 5 min (0 lecturas si está vigente).
  // 3) Solo hace 1 getDoc a app_data/public cuando es estrictamente necesario.
  useEffect(() => {
    if (!isFirebaseConfigured) {
      if (typeof window !== 'undefined') {
        try {
          const savedLocal = localStorage.getItem(LOCAL_DEMO_PUBLIC_KEY);
          if (savedLocal) {
            setSiteData(mergeSiteData(JSON.parse(savedLocal)));
          }
        } catch {
          // Mantener datos por defecto
        }
      }
      setLoading(false);
      return;
    }

    if (initialFromFirestore) {
      writeSessionCache(mergeSiteData(initialSiteData));
      setLoading(false);
      return;
    }

    if (typeof window !== 'undefined') {
      try {
        const rawCache = sessionStorage.getItem(SESSION_CACHE_KEY);
        if (rawCache) {
          const parsed = JSON.parse(rawCache);
          if (parsed?.data && Date.now() - (parsed.timestamp || 0) < CACHE_TTL_MS) {
            setSiteData(mergeSiteData(parsed.data));
            setLoading(false);
            return;
          }
        }
      } catch {
        // Continuar con lectura única a Firestore
      }
    }

    let cancelled = false;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'app_data', 'public'));
        if (!cancelled) {
          if (snap.exists()) {
            const merged = mergeSiteData(snap.data());
            setSiteData(merged);
            writeSessionCache(merged);
          } else {
            writeSessionCache(siteData);
          }
        }
      } catch (err) {
        console.warn('No se pudo leer el documento público de Firestore:', err?.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [initialFromFirestore, initialSiteData, writeSessionCache]);

  /**
   * Fuerza lectura fresca de app_data/public (1 lectura). Útil al abrir el panel Admin.
   */
  const refreshSiteData = useCallback(async () => {
    if (!isFirebaseConfigured) {
      try {
        const savedLocal = localStorage.getItem(LOCAL_DEMO_PUBLIC_KEY);
        if (savedLocal) {
          const merged = mergeSiteData(JSON.parse(savedLocal));
          setSiteData(merged);
          return merged;
        }
      } catch {
        // Ignorar
      }
      return siteData;
    }

    const snap = await getDoc(doc(db, 'app_data', 'public'));
    if (snap.exists()) {
      const merged = mergeSiteData(snap.data());
      setSiteData(merged);
      writeSessionCache(merged);
      return merged;
    }
    return siteData;
  }, [siteData, writeSessionCache]);

  /**
   * Guarda todo el documento público consolidado (1 sola escritura en Firestore)
   * e invalida la caché SSR para que Google vea los cambios de inmediato.
   */
  const saveSiteData = useCallback(
    async (nextData) => {
      const payload = {
        ...mergeSiteData(nextData),
        updatedAt: new Date().toISOString(),
      };

      if (!isFirebaseConfigured) {
        setSiteData(payload);
        if (typeof window !== 'undefined') {
          localStorage.setItem(LOCAL_DEMO_PUBLIC_KEY, JSON.stringify(payload));
        }
        await triggerServerRevalidation();
        return payload;
      }

      await setDoc(doc(db, 'app_data', 'public'), payload);
      setSiteData(payload);
      writeSessionCache(payload);
      await triggerServerRevalidation();
      return payload;
    },
    [writeSessionCache]
  );

  /**
   * Dispara de forma opcional y no bloqueante el aviso por correo según la configuración del Admin.
   */
  const dispatchOptionalEmail = useCallback(
    async ({ type, customerEmail, customerOptIn, payload }) => {
      try {
        const cfg = siteData.notifications || {};
        const isEnabled =
          type === 'sale' ? Boolean(cfg.enabledForSales) : Boolean(cfg.enabledForContacts);
        if (!isEnabled) return;

        const recipients = [];
        if (cfg.sendToCustomerEmail && customerOptIn !== false && customerEmail?.trim()) {
          recipients.push(customerEmail.trim());
        }
        if (cfg.adminRecipientEmail?.trim()) {
          recipients.push(cfg.adminRecipientEmail.trim());
        }
        if (recipients.length === 0) return;

        await fetch('/api/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type,
            recipients,
            subject:
              type === 'sale'
                ? cfg.salesSubject || 'Confirmación de pedido'
                : cfg.contactSubject || 'Confirmación de consulta',
            customText:
              type === 'sale' ? cfg.salesCustomText || '' : cfg.contactCustomText || '',
            brandName: siteData.brand?.name || 'Notificación',
            payload,
          }),
        });
      } catch {
        // Silencioso para no interrumpir la operación comercial
      }
    },
    [siteData.notifications, siteData.brand?.name]
  );

  /**
   * Registra una consulta de contacto en el documento consolidado app_data/inquiries
   * usando arrayUnion (0 lecturas en cliente, 1 escritura).
   */
  const submitInquiry = useCallback(
    async (inquiryInput) => {
      const newInquiry = {
        id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: inquiryInput.name?.trim() || '',
        preferredMethod: inquiryInput.preferredMethod || '',
        contactValue: inquiryInput.contactValue?.trim() || '',
        phone: inquiryInput.phone?.trim() || '',
        email: inquiryInput.email?.trim() || '',
        province: inquiryInput.province || '',
        message: inquiryInput.message?.trim() || '',
        status: 'pendiente',
        createdAt: new Date().toISOString(),
      };

      if (!isFirebaseConfigured) {
        if (typeof window !== 'undefined') {
          const existing = JSON.parse(localStorage.getItem(LOCAL_DEMO_INQUIRIES_KEY) || '[]');
          localStorage.setItem(
            LOCAL_DEMO_INQUIRIES_KEY,
            JSON.stringify([...existing, newInquiry])
          );
        }
        dispatchOptionalEmail({
          type: 'contact',
          customerEmail: newInquiry.email,
          customerOptIn: inquiryInput.wantsEmailCopy,
          payload: newInquiry,
        });
        return newInquiry;
      }

      await setDoc(
        doc(db, 'app_data', 'inquiries'),
        {
          items: arrayUnion(newInquiry),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      dispatchOptionalEmail({
        type: 'contact',
        customerEmail: newInquiry.email,
        customerOptIn: inquiryInput.wantsEmailCopy,
        payload: newInquiry,
      });

      return newInquiry;
    },
    [dispatchOptionalEmail]
  );

  /**
   * Registra un pedido en app_data/orders y descuenta el stock en app_data/public
   * de forma atómica con validación de disponibilidad.
   */
  const submitOrder = useCallback(
    async ({ customer, items }) => {
      const orderNumber = `SC-${Date.now().toString().slice(-6)}`;
      const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

      const newOrder = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderNumber,
        customer: {
          name: customer.name?.trim() || '',
          phone: customer.phone?.trim() || '',
          email: customer.email?.trim() || '',
          province: customer.province || '',
          locality: customer.locality?.trim() || '',
          saleType: customer.saleType || '',
          paymentMethod: customer.paymentMethod || '',
          deliveryMethod: customer.deliveryMethod || '',
          notes: customer.notes?.trim() || '',
        },
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          unit: item.unit || 'Unidad',
          price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity,
        })),
        total,
        status: 'nuevo',
        createdAt: new Date().toISOString(),
      };

      if (!isFirebaseConfigured) {
        const updatedProducts = siteData.shop.products.map((prod) => {
          const ordered = items.find((i) => String(i.id) === String(prod.id));
          if (!ordered) return prod;
          if (prod.stock < ordered.quantity) {
            throw new Error(`Stock insuficiente para ${prod.name}. Disponible: ${prod.stock}.`);
          }
          return { ...prod, stock: Math.max(0, prod.stock - ordered.quantity) };
        });

        const nextSite = {
          ...siteData,
          shop: { ...siteData.shop, products: updatedProducts },
          updatedAt: new Date().toISOString(),
        };
        setSiteData(nextSite);

        if (typeof window !== 'undefined') {
          localStorage.setItem(LOCAL_DEMO_PUBLIC_KEY, JSON.stringify(nextSite));
          const existingOrders = JSON.parse(localStorage.getItem(LOCAL_DEMO_ORDERS_KEY) || '[]');
          localStorage.setItem(
            LOCAL_DEMO_ORDERS_KEY,
            JSON.stringify([...existingOrders, newOrder])
          );
        }
        dispatchOptionalEmail({
          type: 'sale',
          customerEmail: newOrder.customer.email,
          customerOptIn: customer.wantsEmailCopy,
          payload: newOrder,
        });
        return newOrder;
      }

      const publicRef = doc(db, 'app_data', 'public');
      let updatedPublicData = null;

      await runTransaction(db, async (transaction) => {
        const publicSnap = await transaction.get(publicRef);
        const currentPublic = publicSnap.exists()
          ? mergeSiteData(publicSnap.data())
          : mergeSiteData(siteData);

        const nextProducts = currentPublic.shop.products.map((prod) => {
          const ordered = items.find((i) => String(i.id) === String(prod.id));
          if (!ordered) return prod;
          if (Number(prod.stock) < Number(ordered.quantity)) {
            throw new Error(
              `Stock insuficiente para "${prod.name}". Disponible actual: ${prod.stock}.`
            );
          }
          return {
            ...prod,
            stock: Math.max(0, Number(prod.stock) - Number(ordered.quantity)),
          };
        });

        updatedPublicData = {
          ...currentPublic,
          shop: {
            ...currentPublic.shop,
            products: nextProducts,
          },
          updatedAt: new Date().toISOString(),
        };

        if (publicSnap.exists()) {
          transaction.update(publicRef, {
            shop: updatedPublicData.shop,
            updatedAt: updatedPublicData.updatedAt,
          });
        } else {
          transaction.set(publicRef, updatedPublicData);
        }
      });

      await setDoc(
        doc(db, 'app_data', 'orders'),
        {
          items: arrayUnion(newOrder),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      if (updatedPublicData) {
        setSiteData(updatedPublicData);
        writeSessionCache(updatedPublicData);
      }
      await triggerServerRevalidation();

      dispatchOptionalEmail({
        type: 'sale',
        customerEmail: newOrder.customer.email,
        customerOptIn: customer.wantsEmailCopy,
        payload: newOrder,
      });

      return newOrder;
    },
    [siteData, writeSessionCache, dispatchOptionalEmail]
  );

  /**
   * Métodos exclusivos para el panel Admin:
   * Lectura y actualización de documentos consolidados de Pedidos y Consultas (1 lectura cada uno).
   */
  const fetchAdminOrders = useCallback(async () => {
    if (!isFirebaseConfigured) {
      if (typeof window === 'undefined') return [];
      return JSON.parse(localStorage.getItem(LOCAL_DEMO_ORDERS_KEY) || '[]');
    }
    const snap = await getDoc(doc(db, 'app_data', 'orders'));
    return snap.exists() && Array.isArray(snap.data().items) ? snap.data().items : [];
  }, []);

  const saveAdminOrders = useCallback(async (ordersList) => {
    if (!isFirebaseConfigured) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOCAL_DEMO_ORDERS_KEY, JSON.stringify(ordersList));
      }
      return ordersList;
    }
    await setDoc(doc(db, 'app_data', 'orders'), {
      items: ordersList,
      updatedAt: new Date().toISOString(),
    });
    return ordersList;
  }, []);

  const fetchAdminInquiries = useCallback(async () => {
    if (!isFirebaseConfigured) {
      if (typeof window === 'undefined') return [];
      return JSON.parse(localStorage.getItem(LOCAL_DEMO_INQUIRIES_KEY) || '[]');
    }
    const snap = await getDoc(doc(db, 'app_data', 'inquiries'));
    return snap.exists() && Array.isArray(snap.data().items) ? snap.data().items : [];
  }, []);

  const saveAdminInquiries = useCallback(async (inquiriesList) => {
    if (!isFirebaseConfigured) {
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOCAL_DEMO_INQUIRIES_KEY, JSON.stringify(inquiriesList));
      }
      return inquiriesList;
    }
    await setDoc(doc(db, 'app_data', 'inquiries'), {
      items: inquiriesList,
      updatedAt: new Date().toISOString(),
    });
    return inquiriesList;
  }, []);

  return (
    <SiteContext.Provider
      value={{
        siteData,
        loading,
        isFirebaseConfigured,
        refreshSiteData,
        saveSiteData,
        submitInquiry,
        submitOrder,
        fetchAdminOrders,
        saveAdminOrders,
        fetchAdminInquiries,
        saveAdminInquiries,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite debe utilizarse dentro de un SiteProvider');
  }
  return context;
}
