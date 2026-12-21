"use client";
import { useState, useEffect } from 'react';
import { CheckCircle, MessageCircle, ShieldCheck } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { useCart } from '@/context/CartContext';
import { buildOrderWhatsappUrl } from '@/lib/whatsapp';
import { InfoTooltip } from './common/InfoTooltip';

export function CheckoutForm({ onOrderSuccess, compact = false }) {
  const { siteData, submitOrder } = useSite();
  const { cart, getTotalPrice, clearCart } = useCart();

  const provinces = siteData.contact?.provinces || ['San Juan', 'Mendoza', 'San Luis', 'Córdoba', 'Otra provincia'];
  const saleTypes = siteData.shop?.saleTypes || ['Venta Minorista', 'Venta Mayorista'];
  const paymentMethods = siteData.shop?.paymentMethods || ['Transferencia bancaria', 'Efectivo / Contado'];
  const deliveryMethods = siteData.shop?.deliveryMethods || [
    'Envío a domicilio / establecimiento',
    'Retiro en punto de entrega',
  ];

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    province: provinces[0] || '',
    locality: '',
    saleType: saleTypes[0] || '',
    paymentMethod: paymentMethods[0] || '',
    deliveryMethod: deliveryMethods[0] || '',
    notes: '',
    wantsEmailCopy: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    setCustomer((prev) => ({
      ...prev,
      province: provinces.includes(prev.province) ? prev.province : provinces[0] || '',
      saleType: saleTypes.includes(prev.saleType) ? prev.saleType : saleTypes[0] || '',
      paymentMethod: paymentMethods.includes(prev.paymentMethod)
        ? prev.paymentMethod
        : paymentMethods[0] || '',
      deliveryMethod: deliveryMethods.includes(prev.deliveryMethod)
        ? prev.deliveryMethod
        : deliveryMethods[0] || '',
    }));
  }, [provinces, saleTypes, paymentMethods, deliveryMethods]);

  const canReceiveOptionalEmail =
    Boolean(siteData.notifications?.enabledForSales) &&
    Boolean(siteData.notifications?.sendToCustomerEmail) &&
    Boolean(customer.email.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setError('');
    setSubmitting(true);

    try {
      const createdOrder = await submitOrder({
        customer,
        items: cart,
      });

      const waUrl = buildOrderWhatsappUrl(
        createdOrder,
        siteData.brand?.whatsappNumber,
        siteData.brand?.name
      );

      clearCart();
      setConfirmedOrder({ order: createdOrder, waUrl });

      if (typeof window !== 'undefined') {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }

      if (onOrderSuccess) {
        onOrderSuccess(createdOrder, waUrl);
      }
    } catch (err) {
      setError(
        err?.message ||
          'No se pudo procesar el pedido. Verificá la disponibilidad de stock e intentá nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-white rounded-lg shadow-xl border-2 border-emerald-200 p-8 text-center space-y-5">
        <div className="flex justify-center">
          <div className="bg-emerald-800 p-4 rounded-full">
            <CheckCircle className="w-10 h-10 text-amber-300" />
          </div>
        </div>
        <h3 className="text-3xl font-serif text-emerald-900">
          ¡Pedido #{confirmedOrder.order.orderNumber} Registrado!
        </h3>
        <p className="text-gray-700 leading-relaxed max-w-md mx-auto">
          El stock solicitado quedó reservado en el sistema y se generó el resumen para finalizar la coordinación por WhatsApp.
        </p>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-emerald-900">
          Total del pedido:{' '}
          <strong>${confirmedOrder.order.total.toLocaleString('es-AR')} ARS</strong>
        </div>
        <a
          href={confirmedOrder.waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 w-full bg-emerald-700 text-white py-4 px-6 rounded-lg hover:bg-emerald-800 transition-colors text-lg"
        >
          <MessageCircle className="w-5 h-5 text-amber-300" />
          Abrir Conversación en WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between border-b border-amber-200 pb-3">
        <h3 className="text-2xl font-serif text-emerald-900 flex items-center">
          Datos del Pedido y Entrega
          <InfoTooltip
            align="right"
            title="Proceso de confirmación"
            text="Registra los datos del comprador, la modalidad de venta, pago y entrega, descuenta automáticamente las unidades del inventario y abre WhatsApp con la orden lista."
          />
        </h3>
      </div>

      <div>
        <label className="block text-sm text-gray-700 mb-1.5">
          Nombre y Apellido o Razón Social *
        </label>
        <input
          type="text"
          required
          value={customer.name}
          onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
          placeholder="Denominación del comprador o empresa"
          className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className={compact ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
        <div>
          <label className="block text-sm text-gray-700 mb-1.5">Teléfono / WhatsApp *</label>
          <input
            type="tel"
            required
            value={customer.phone}
            onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
            placeholder="Número telefónico de contacto"
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1.5">Correo electrónico (opcional)</label>
          <input
            type="email"
            value={customer.email}
            onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
            placeholder="Correo opcional para comprobante"
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {canReceiveOptionalEmail && (
        <label className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 text-sm text-emerald-950 cursor-pointer">
          <input
            type="checkbox"
            checked={customer.wantsEmailCopy}
            onChange={(e) => setCustomer({ ...customer, wantsEmailCopy: e.target.checked })}
            className="w-4 h-4 accent-emerald-700"
          />
          <span>Recibir notificación de este pedido en el correo ingresado</span>
        </label>
      )}

      <div className={compact ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
        <div>
          <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
            Tipo de Venta *
            <InfoTooltip
              title="Modalidad comercial"
              text="Indica bajo qué régimen comercial habilitado por administración se solicita la operación."
            />
          </label>
          <select
            required
            value={customer.saleType}
            onChange={(e) => setCustomer({ ...customer, saleType: e.target.value })}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white"
          >
            {saleTypes.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
            Medio de Pago *
            <InfoTooltip
              title="Forma de pago"
              text="Selecciona el medio de pago preferido entre las opciones admitidas por administración."
            />
          </label>
          <select
            required
            value={customer.paymentMethod}
            onChange={(e) => setCustomer({ ...customer, paymentMethod: e.target.value })}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white"
          >
            {paymentMethods.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={compact ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
        <div>
          <label className="block text-sm text-gray-700 mb-1.5">Provincia *</label>
          <select
            required
            value={customer.province}
            onChange={(e) => setCustomer({ ...customer, province: e.target.value })}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white"
          >
            {provinces.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm text-gray-700 mb-1.5">Localidad / Departamento *</label>
          <input
            type="text"
            required
            value={customer.locality}
            onChange={(e) => setCustomer({ ...customer, locality: e.target.value })}
            placeholder="Ciudad o departamento de destino"
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
          Modalidad de Entrega *
          <InfoTooltip
            title="Opción logística"
            text="Define si el pedido requiere envío o retiro en los puntos configurados por administración."
          />
        </label>
        <select
          required
          value={customer.deliveryMethod}
          onChange={(e) => setCustomer({ ...customer, deliveryMethod: e.target.value })}
          className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white"
        >
          {deliveryMethods.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm text-gray-700 mb-1.5">
          Observaciones o datos de facturación (opcional)
        </label>
        <textarea
          rows={2}
          value={customer.notes}
          onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
          placeholder="Datos fiscales o indicaciones adicionales de entrega"
          className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
        />
      </div>

      {siteData.shop?.checkoutNote && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3.5 text-xs text-gray-700 flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
          <span>{siteData.shop.checkoutNote}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      <div className="pt-2 border-t border-amber-200">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-serif text-emerald-900">Total a confirmar:</span>
          <span className="text-2xl font-serif text-emerald-800">
            ${getTotalPrice().toLocaleString('es-AR')}
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting || cart.length === 0}
          className="w-full bg-emerald-700 text-white py-4 px-6 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors text-lg flex items-center justify-center gap-2 shadow-md"
        >
          <MessageCircle className="w-5 h-5 text-amber-300" />
          {submitting ? 'Registrando pedido...' : 'Confirmar Pedido y Enviar por WhatsApp'}
        </button>
      </div>
    </form>
  );
}
