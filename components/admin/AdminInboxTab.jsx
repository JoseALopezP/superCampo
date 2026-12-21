"use client";
import { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  MessageCircle,
  Mail,
  Phone,
  Trash2,
  ShoppingBag,
  Inbox,
} from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { cleanWhatsappNumber } from '@/lib/whatsapp';

export function AdminInboxTab() {
  const {
    siteData,
    fetchAdminOrders,
    saveAdminOrders,
    fetchAdminInquiries,
    saveAdminInquiries,
  } = useSite();

  const [subTab, setSubTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const [ordData, inqData] = await Promise.all([
        fetchAdminOrders(),
        fetchAdminInquiries(),
      ]);
      setOrders(
        [...ordData].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
      );
      setInquiries(
        [...inqData].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        )
      );
    } catch (err) {
      console.error('Error al cargar bandeja comercial:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchAdminOrders, fetchAdminInquiries]);

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    setSaving(true);
    try {
      const updated = orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus } : o
      );
      setOrders(updated);
      await saveAdminOrders(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (!confirm('¿Eliminar este pedido del registro?')) return;
    setSaving(true);
    try {
      const updated = orders.filter((o) => o.id !== orderId);
      setOrders(updated);
      await saveAdminOrders(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleInquiryStatusChange = async (inqId, nextStatus) => {
    setSaving(true);
    try {
      const updated = inquiries.map((i) =>
        i.id === inqId ? { ...i, status: nextStatus } : i
      );
      setInquiries(updated);
      await saveAdminInquiries(updated);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteInquiry = async (inqId) => {
    if (!confirm('¿Eliminar esta consulta de la bandeja?')) return;
    setSaving(true);
    try {
      const updated = inquiries.filter((i) => i.id !== inqId);
      setInquiries(updated);
      await saveAdminInquiries(updated);
    } finally {
      setSaving(false);
    }
  };

  const pendingOrdersCount = orders.filter((o) => o.status === 'nuevo').length;
  const pendingInquiriesCount = inquiries.filter((i) => i.status === 'pendiente').length;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSubTab('orders')}
              className={`px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors ${
                subTab === 'orders'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-amber-50 text-emerald-900 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <span>Pedidos de Tienda ({orders.length})</span>
              {pendingOrdersCount > 0 && (
                <span className="bg-amber-400 text-emerald-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  {pendingOrdersCount} nuevos
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubTab('inquiries')}
              className={`px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-colors ${
                subTab === 'inquiries'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-amber-50 text-emerald-900 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <Inbox className="w-4 h-4 text-amber-300" />
              <span>Consultas de Portada ({inquiries.length})</span>
              {pendingInquiriesCount > 0 && (
                <span className="bg-amber-400 text-emerald-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  {pendingInquiriesCount} pendientes
                </span>
              )}
            </button>

            <InfoTooltip
              title="Bandeja consolidada"
              text="Concentra todos los pedidos en un único documento y todas las consultas en otro para reducir al mínimo las lecturas sobre Firebase."
            />
          </div>

          <button
            type="button"
            onClick={loadInbox}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-emerald-700 text-emerald-800 hover:bg-amber-50 text-sm transition-colors self-start"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar Bandeja
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow p-12 text-center border-2 border-amber-200">
          <p className="text-lg font-serif text-emerald-900">Cargando registros comerciales...</p>
        </div>
      ) : subTab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center border-2 border-amber-200 text-gray-600">
              Todavía no se registraron pedidos desde la tienda online.
            </div>
          ) : (
            orders.map((order) => {
              const customerWa = order.customer?.phone
                ? `https://wa.me/${cleanWhatsappNumber(order.customer.phone)}?text=${encodeURIComponent(
                    `Hola ${order.customer.name}, nos comunicamos por tu pedido #${order.orderNumber}.`
                  )}`
                : null;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-lg shadow-md p-6 border-2 border-amber-200 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-amber-100 pb-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-serif text-emerald-900">
                          Pedido #{order.orderNumber}
                        </h3>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            order.status === 'nuevo'
                              ? 'bg-amber-300 text-emerald-950'
                              : order.status === 'completado'
                              ? 'bg-emerald-100 text-emerald-900'
                              : order.status === 'cancelado'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-900'
                          }`}
                        >
                          {(order.status || 'nuevo').toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString('es-AR')
                          : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={order.status || 'nuevo'}
                        onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                        className="px-3 py-1.5 border-2 border-gray-300 rounded-lg text-sm bg-white focus:border-emerald-600 focus:outline-none"
                      >
                        <option value="nuevo">Nuevo</option>
                        <option value="en preparación">En preparación</option>
                        <option value="despachado">Despachado</option>
                        <option value="completado">Completado</option>
                        <option value="cancelado">Cancelado</option>
                      </select>

                      {customerWa && (
                        <a
                          href={customerWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg hover:bg-emerald-800 text-sm inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-4 h-4 text-amber-300" />
                          WhatsApp
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(order.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Eliminar pedido"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1 text-gray-700">
                      <p>
                        <strong>Cliente:</strong> {order.customer?.name}
                      </p>
                      <p>
                        <strong>Teléfono:</strong> {order.customer?.phone}
                      </p>
                      {order.customer?.email && (
                        <p>
                          <strong>Email:</strong> {order.customer.email}
                        </p>
                      )}
                      {order.customer?.saleType && (
                        <p>
                          <strong>Tipo de venta:</strong> {order.customer.saleType}
                        </p>
                      )}
                      {order.customer?.paymentMethod && (
                        <p>
                          <strong>Medio de pago:</strong> {order.customer.paymentMethod}
                        </p>
                      )}
                      <p>
                        <strong>Destino:</strong> {order.customer?.locality},{' '}
                        {order.customer?.province}
                      </p>
                      <p>
                        <strong>Entrega:</strong> {order.customer?.deliveryMethod}
                      </p>
                      {order.customer?.notes && (
                        <p className="text-emerald-900 bg-amber-50 p-2 rounded border border-amber-200 mt-1">
                          <strong>Notas:</strong> {order.customer.notes}
                        </p>
                      )}
                    </div>

                    <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-3.5 space-y-2">
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex justify-between text-gray-800">
                          <span>
                            <strong>{item.quantity}x</strong> {item.name} ({item.unit})
                          </span>
                          <span>${Number(item.subtotal).toLocaleString('es-AR')}</span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-amber-200 flex justify-between font-serif text-lg text-emerald-900">
                        <span>Total:</span>
                        <span>${Number(order.total).toLocaleString('es-AR')} ARS</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center border-2 border-amber-200 text-gray-600">
              No hay consultas recibidas desde el formulario de contacto todavía.
            </div>
          ) : (
            inquiries.map((inq) => {
              const waHref = inq.phone
                ? `https://wa.me/${cleanWhatsappNumber(inq.phone)}?text=${encodeURIComponent(
                    `Hola ${inq.name}, nos comunicamos en respuesta a tu consulta.`
                  )}`
                : null;

              return (
                <div
                  key={inq.id}
                  className="bg-white rounded-lg shadow-md p-6 border-2 border-amber-200 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-100 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-xl font-serif text-emerald-900">{inq.name}</h3>
                        <span className="bg-emerald-800 text-amber-300 text-xs font-medium px-3 py-1 rounded-full">
                          Prefiere: {inq.preferredMethod || 'Cualquier medio'}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            inq.status === 'pendiente'
                              ? 'bg-amber-200 text-emerald-950'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {(inq.status || 'pendiente').toUpperCase()}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {inq.province ? `${inq.province} • ` : ''}
                        {inq.createdAt
                          ? new Date(inq.createdAt).toLocaleString('es-AR')
                          : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={inq.status || 'pendiente'}
                        onChange={(e) => handleInquiryStatusChange(inq.id, e.target.value)}
                        className="px-3 py-1.5 border-2 border-gray-300 rounded-lg text-sm bg-white focus:border-emerald-600 focus:outline-none"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="contactado">Contactado</option>
                        <option value="archivado">Archivado</option>
                      </select>

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-700 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-800 text-xs inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-amber-300" />
                          WhatsApp
                        </a>
                      )}
                      {inq.phone && (
                        <a
                          href={`tel:${inq.phone.replace(/[^+\d]/g, '')}`}
                          className="border border-emerald-700 text-emerald-800 px-3 py-1.5 rounded-lg hover:bg-amber-50 text-xs inline-flex items-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Llamar
                        </a>
                      )}
                      {inq.email && (
                        <a
                          href={`mailto:${inq.email}?subject=${encodeURIComponent(
                            `Respuesta a tu consulta - ${siteData.brand?.name || 'Administración'}`
                          )}`}
                          className="border border-emerald-700 text-emerald-800 px-3 py-1.5 rounded-lg hover:bg-amber-50 text-xs inline-flex items-center gap-1.5"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Email
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                        title="Eliminar consulta"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-700">
                    {inq.phone && (
                      <span>
                        <strong>Teléfono:</strong> {inq.phone}
                      </span>
                    )}
                    {inq.email && (
                      <span>
                        <strong>Email:</strong> {inq.email}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-800 bg-amber-50/70 border border-amber-200 rounded-lg p-3.5 text-sm leading-relaxed whitespace-pre-line">
                    {inq.message}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
