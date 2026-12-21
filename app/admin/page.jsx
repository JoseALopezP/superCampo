"use client";
import { useState, useEffect, useMemo } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
} from 'firebase/auth';
import {
  Lock,
  LogOut,
  Save,
  RotateCcw,
  Package,
  LayoutTemplate,
  PhoneCall,
  Search,
  Inbox,
  CheckCircle,
  Database,
  ExternalLink,
  Mail,
  Bell,
} from 'lucide-react';
import Link from 'next/link';
import { auth, isFirebaseConfigured } from '@/firebase/config';
import { useSite } from '@/context/SiteContext';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { BrandIcon } from '@/components/common/BrandIcon';
import { AdminCatalogTab } from '@/components/admin/AdminCatalogTab';
import { AdminLandingTab } from '@/components/admin/AdminLandingTab';
import { AdminContactTab } from '@/components/admin/AdminContactTab';
import { AdminSeoTab } from '@/components/admin/AdminSeoTab';
import { AdminNotificationsTab } from '@/components/admin/AdminNotificationsTab';
import { AdminInboxTab } from '@/components/admin/AdminInboxTab';

const EMAIL_LINK_STORAGE_KEY = 'supercampo_admin_email_signin';

export default function AdminPage() {
  const { siteData, refreshSiteData, saveSiteData } = useSite();

  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(isFirebaseConfigured);
  const [localPreviewSession, setLocalPreviewSession] = useState(false);

  const [loginMode, setLoginMode] = useState('password'); // 'password' | 'email-link' | 'confirm-link'
  const [pendingEmailLinkUrl, setPendingEmailLinkUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState('catalog');
  const [draft, setDraft] = useState(siteData);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthChecking(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthChecking(false);
    });

    // Detectar retorno desde vínculo de acceso sin contraseña enviado al correo
    if (typeof window !== 'undefined' && isSignInWithEmailLink(auth, window.location.href)) {
      const currentHref = window.location.href;
      const savedEmail = window.localStorage.getItem(EMAIL_LINK_STORAGE_KEY);

      if (savedEmail) {
        setSigningIn(true);
        signInWithEmailLink(auth, savedEmail, currentHref)
          .then(() => {
            window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
            window.history.replaceState({}, document.title, window.location.pathname);
          })
          .catch(() => {
            setAuthError(
              'El vínculo de acceso expiró o ya fue utilizado. Solicitá un vínculo nuevo.'
            );
            window.history.replaceState({}, document.title, window.location.pathname);
          })
          .finally(() => {
            setSigningIn(false);
          });
      } else {
        // Si abrió el correo desde otro navegador o dispositivo, pedir confirmación del email
        setPendingEmailLinkUrl(currentHref);
        setLoginMode('confirm-link');
        setAuthChecking(false);
      }
    }

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setDraft(siteData);
  }, [siteData]);

  const isAuthenticated = isFirebaseConfigured ? Boolean(user) : localPreviewSession;

  useEffect(() => {
    if (isAuthenticated) {
      refreshSiteData().then((fresh) => {
        if (fresh) setDraft(fresh);
      });
    }
  }, [isAuthenticated]);

  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(siteData);
  }, [draft, siteData]);

  const docSizeKb = useMemo(() => {
    try {
      const bytes = new Blob([JSON.stringify(draft)]).size;
      return (bytes / 1024).toFixed(1);
    } catch {
      return '0.0';
    }
  }, [draft]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setResetNotice('');

    if (!isFirebaseConfigured) {
      setAuthError(
        'Las credenciales de Firebase aún no están configuradas en .env.local. Podés probar el panel abajo en modo local.'
      );
      return;
    }

    setSigningIn(true);
    try {
      if (loginMode === 'confirm-link' && pendingEmailLinkUrl) {
        await signInWithEmailLink(auth, email.trim(), pendingEmailLinkUrl);
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        setPendingEmailLinkUrl('');
        setLoginMode('password');
      } else if (loginMode === 'email-link') {
        const actionCodeSettings = {
          url: `${window.location.origin}/admin`,
          handleCodeInApp: true,
        };
        await sendSignInLinkToEmail(auth, email.trim(), actionCodeSettings);
        window.localStorage.setItem(EMAIL_LINK_STORAGE_KEY, email.trim());
        setResetNotice(
          `Enviamos un vínculo de acceso directo a ${email.trim()}. Abrí el correo y tocá el enlace para ingresar sin contraseña.`
        );
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch {
      if (loginMode === 'email-link') {
        setAuthError(
          'No se pudo enviar el vínculo de acceso. Verificá que el correo esté autorizado y que el dominio esté habilitado en Firebase Authentication.'
        );
      } else if (loginMode === 'confirm-link') {
        setAuthError(
          'El correo no coincide con el vínculo enviado o el enlace ya expiró. Solicitá uno nuevo.'
        );
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        setPendingEmailLinkUrl('');
        setLoginMode('email-link');
      } else {
        setAuthError('Correo o contraseña incorrectos, o usuario no habilitado en Firebase Auth.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError('');
    setResetNotice('');
    if (!email.trim()) {
      setAuthError('Ingresá tu correo arriba para enviarte el enlace de recuperación.');
      return;
    }
    if (!isFirebaseConfigured) {
      setAuthError('Configurá Firebase en .env.local para enviar correos de recuperación.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetNotice('Enviamos un correo con instrucciones para restablecer tu contraseña.');
    } catch {
      setAuthError('No se pudo enviar el correo de recuperación. Verificá la dirección ingresada.');
    }
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured) {
      await signOut(auth);
    } else {
      setLocalPreviewSession(false);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSaveMessage('');
    try {
      await saveSiteData(draft);
      setSaveMessage('Cambios publicados correctamente.');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (err) {
      alert(
        'Error al guardar en Firebase: verificá tu sesión y las reglas de Firestore. ' +
          (err?.message || '')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    if (!confirm('¿Descartar todos los cambios no guardados?')) return;
    setDraft(siteData);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center">
        <p className="text-xl font-serif text-emerald-900">Verificando acceso...</p>
      </div>
    );
  }

  // PANTALLA DE LOGIN PROTEGIDA CON EL MISMO LENGUAJE DE DISEÑO
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md bg-white rounded-lg shadow-2xl border-2 border-amber-200 overflow-hidden">
          <div className="bg-emerald-900 text-white p-8 text-center border-b-4 border-amber-400">
            <div className="flex justify-center mb-3">
              <div className="bg-emerald-800 p-3.5 rounded-full border border-amber-400">
                <Lock className="w-8 h-8 text-amber-300" />
              </div>
            </div>
            <h1 className="text-3xl font-serif text-white">Acceso Administrativo</h1>
            <p className="text-sm text-amber-200 mt-1">
              Panel privado de gestión de contenidos y ventas
            </p>
          </div>

          <div className="p-8 space-y-5">
            {loginMode !== 'confirm-link' ? (
              <div className="flex items-center gap-2 bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('password');
                    setAuthError('');
                    setResetNotice('');
                  }}
                  className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                    loginMode === 'password'
                      ? 'bg-emerald-800 text-white shadow'
                      : 'text-emerald-900 hover:bg-amber-100'
                  }`}
                >
                  Con Contraseña
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('email-link');
                    setAuthError('');
                    setResetNotice('');
                  }}
                  className={`flex-1 py-2 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors inline-flex items-center justify-center gap-1.5 ${
                    loginMode === 'email-link'
                      ? 'bg-emerald-800 text-white shadow'
                      : 'text-emerald-900 hover:bg-amber-100'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Vínculo al Correo</span>
                </button>
                <InfoTooltip
                  align="right"
                  title="Dos Métodos de Ingreso Seguro"
                  text="Podés entrar con tu contraseña habitual o elegir 'Vínculo al Correo' para recibir un enlace único en tu casilla e ingresar con un clic sin escribir contraseña."
                />
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-300 text-emerald-950 text-sm rounded-lg p-3.5">
                Confirmá tu dirección de correo electrónico para finalizar el acceso mediante el vínculo recibido.
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm text-gray-700 mb-1.5">
                  Correo Electrónico
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico autorizado"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {loginMode === 'password' && (
                <div>
                  <label htmlFor="admin-password" className="block text-sm text-gray-700 mb-1.5">
                    Contraseña
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
                  {authError}
                </div>
              )}

              {resetNotice && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-lg p-3 leading-relaxed">
                  {resetNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full bg-emerald-700 text-white py-3.5 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors font-medium text-lg"
              >
                {signingIn
                  ? 'Procesando...'
                  : loginMode === 'email-link'
                  ? 'Enviar Vínculo de Acceso'
                  : loginMode === 'confirm-link'
                  ? 'Confirmar Correo e Ingresar'
                  : 'Iniciar Sesión'}
              </button>
            </form>

            {loginMode === 'password' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-sm text-emerald-800 hover:text-emerald-950 underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            {!isFirebaseConfigured && (
              <div className="pt-4 border-t border-amber-200 space-y-3">
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3 leading-relaxed">
                  <strong>Entorno sin credenciales Firebase activas:</strong> Configurá tus claves
                  en <code>.env.local</code> para habilitar Firebase Auth real en producción.
                  Mientras tanto, podés abrir la vista previa local para probar la edición.
                </p>
                <button
                  type="button"
                  onClick={() => setLocalPreviewSession(true)}
                  className="w-full py-2.5 px-4 rounded-lg border-2 border-emerald-700 text-emerald-800 hover:bg-amber-50 transition-colors text-sm font-medium"
                >
                  Probar Panel en Modo Local
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    );
  }

  const tabs = [
    {
      id: 'catalog',
      label: 'Catálogo y Ventas',
      icon: Package,
      help: 'Gestión de productos, stock, precios, tipos de venta, pagos y entregas.',
    },
    {
      id: 'landing',
      label: 'Portada y Carrusel',
      icon: LayoutTemplate,
      help: 'Edición de imágenes y textos de portada, muestras del carrusel y zonas de cobertura.',
    },
    {
      id: 'contact',
      label: 'Ícono, Marca y Contacto',
      icon: PhoneCall,
      help: 'Subida de ícono de marca y pestaña, medios de contacto admitidos, WhatsApp y pie de página.',
    },
    {
      id: 'notifications',
      label: 'Notificaciones',
      icon: Bell,
      help: 'Activación opcional de avisos por correo para ventas y contactos con textos editables.',
    },
    {
      id: 'seo',
      label: 'SEO y Buscadores',
      icon: Search,
      help: 'Metadatos de indexación, tarjeta social OpenGraph y datos estructurados.',
    },
    {
      id: 'inbox',
      label: 'Pedidos y Consultas',
      icon: Inbox,
      help: 'Registro de compras y consultas recibidas desde el sitio.',
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white pb-24">
      {/* Cabecera del Panel Admin */}
      <section className="bg-emerald-900 text-white py-8 border-b-4 border-amber-400">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-800 p-3 rounded-lg border border-amber-400 mt-1">
              <BrandIcon className="w-8 h-8 text-amber-400" />
            </div>
            <div>
              <h1 className="text-4xl font-serif text-white flex items-center">
                Panel de Administración
                <InfoTooltip
                  title="Ruta Privada y No Indexada"
                  text="Este panel no tiene ningún enlace visible en la web pública y está bloqueado para buscadores (noindex / robots.txt). Solo se accede ingresando directo a /admin con credenciales válidas."
                />
              </h1>
              <p className="text-amber-200 text-sm mt-1">
                {user?.email
                  ? `Sesión activa: ${user.email}`
                  : 'Modo demostración local (datos en navegador)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-emerald-800/90 border border-amber-400/60 px-3.5 py-2 rounded-lg text-xs text-amber-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-amber-300" />
              <span>Documento único: {docSizeKb} KB / 1024 KB</span>
              <InfoTooltip
                align="right"
                title="Consumo Ultra Bajo de Firebase"
                text="Toda la configuración de portada, carrusel, SEO y catálogo convive en un único documento (app_data/public). Esto reduce las lecturas de cientos por visita a 1 sola lectura cacheada."
              />
            </div>

            <Link
              href="/ventas"
              target="_blank"
              className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-amber-200 text-sm inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Ver Tienda</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg border border-amber-300/60 hover:bg-emerald-800 text-white text-sm inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4 text-amber-300" />
              Salir
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 pt-8">
        {/* Navegación por Pestañas con ayuda en hover */}
        <div className="bg-white rounded-lg shadow-md border-2 border-amber-200 p-2 mb-8 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <div key={tab.id} className="flex items-center">
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow'
                      : 'text-emerald-950 hover:bg-amber-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-emerald-700'}`} />
                  <span>{tab.label}</span>
                </button>
                <span className="pr-2">
                  <InfoTooltip title={tab.label} text={tab.help} />
                </span>
              </div>
            );
          })}
        </div>

        {/* Aviso de guardado exitoso */}
        {saveMessage && (
          <div className="mb-6 bg-emerald-50 border-2 border-emerald-300 text-emerald-900 px-5 py-3.5 rounded-lg flex items-center gap-2.5 shadow-sm">
            <CheckCircle className="w-5 h-5 text-emerald-700 flex-shrink-0" />
            <span className="font-medium">{saveMessage}</span>
          </div>
        )}

        {/* Barra superior de publicación si hay cambios o botón permanente */}
        {activeTab !== 'inbox' && (
          <div className="mb-6 bg-white rounded-lg shadow border-2 border-amber-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm">
              {hasUnsavedChanges ? (
                <span className="text-amber-800 font-medium">
                  ● Tenés modificaciones pendientes de publicar.
                </span>
              ) : (
                <span className="text-gray-600">
                  Todo sincronizado. Podés editar varias secciones y publicar todo junto en una sola operación.
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {hasUnsavedChanges && (
                <button
                  type="button"
                  onClick={handleDiscard}
                  disabled={saving}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Descartar
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving || !hasUnsavedChanges}
                className="bg-emerald-700 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-800 disabled:opacity-50 transition-colors text-sm font-medium inline-flex items-center gap-2 shadow-sm"
              >
                <Save className="w-4 h-4 text-amber-300" />
                {saving ? 'Guardando...' : 'Guardar Todo en Firebase'}
              </button>
            </div>
          </div>
        )}

        {/* Contenido de la Pestaña Activa */}
        {activeTab === 'catalog' && <AdminCatalogTab draft={draft} setDraft={setDraft} />}
        {activeTab === 'landing' && <AdminLandingTab draft={draft} setDraft={setDraft} />}
        {activeTab === 'contact' && <AdminContactTab draft={draft} setDraft={setDraft} />}
        {activeTab === 'notifications' && (
          <AdminNotificationsTab draft={draft} setDraft={setDraft} />
        )}
        {activeTab === 'seo' && <AdminSeoTab draft={draft} setDraft={setDraft} />}
        {activeTab === 'inbox' && <AdminInboxTab />}
      </div>

      {/* Barra inferior flotante cuando hay cambios sin guardar */}
      {hasUnsavedChanges && activeTab !== 'inbox' && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-emerald-900 text-white border-t-4 border-amber-400 shadow-2xl">
          <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-amber-100">
              Tenés cambios sin publicar. Guardalos todos juntos en <strong>1 sola escritura</strong> de Firebase.
            </p>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="flex-1 sm:flex-initial px-4 py-2 rounded-lg border border-amber-300 text-amber-100 hover:bg-emerald-800 text-sm"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={handleSaveAll}
                disabled={saving}
                className="flex-1 sm:flex-initial bg-amber-400 text-emerald-950 font-semibold px-6 py-2 rounded-lg hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 text-sm shadow"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Publicando...' : 'Publicar Cambios Ahora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
