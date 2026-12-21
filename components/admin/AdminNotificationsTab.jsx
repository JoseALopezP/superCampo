"use client";
import { useState } from 'react';
import { Bell, Send, CheckCircle } from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';

export function AdminNotificationsTab({ draft, setDraft }) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState('');

  const notif = draft.notifications || {};

  const updateNotif = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      notifications: {
        ...(prev.notifications || {}),
        [field]: value,
      },
    }));
  };

  const handleTestEmail = async () => {
    const target = notif.adminRecipientEmail?.trim();
    if (!target) {
      setTestResult('Cargá primero un correo receptor arriba para enviar una prueba.');
      return;
    }
    setTesting(true);
    setTestResult('');
    try {
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          recipients: [target],
          subject: notif.contactSubject || 'Prueba de notificación',
          customText: notif.contactCustomText || 'Mensaje de verificación del sistema de correo.',
          brandName: draft.brand?.name || 'Administración',
          payload: {
            name: 'Verificación de Sistema',
            preferredMethod: 'Correo electrónico',
            email: target,
            province: 'San Juan',
            message: 'Comprobación de envío opcional de notificaciones.',
          },
        }),
      });
      const data = await res.json();
      if (data.sent) {
        setTestResult(`Correo de verificación enviado a ${target}.`);
      } else {
        setTestResult(data.reason || data.error || 'No se pudo enviar el correo.');
      }
    } catch {
      setTestResult('Error de red al intentar enviar la prueba.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-6">
        <div className="border-b border-amber-200 pb-3">
          <h2 className="text-2xl font-serif text-emerald-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-emerald-700" />
            <span>Notificaciones Opcionales por Correo Electrónico</span>
            <InfoTooltip
              title="Activación opcional"
              text="Permite habilitar o desactivar en cualquier momento el envío automático de correos para ventas y contactos, enviando únicamente al correo cargado y con textos independientes editables."
            />
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Todos los envíos son opcionales. Si ambos interruptores están desactivados, no se emite ningún correo.
          </p>
        </div>

        {/* Interruptores de activación */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex items-start gap-3 bg-amber-50 border-2 border-amber-200 p-4 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(notif.enabledForSales)}
              onChange={(e) => updateNotif('enabledForSales', e.target.checked)}
              className="w-5 h-5 accent-emerald-700 mt-0.5"
            />
            <div>
              <span className="font-medium text-emerald-950 block">
                Notificar Ventas
              </span>
              <span className="text-xs text-gray-600">
                Habilita el envío de correo cuando se confirma un pedido en la tienda.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 bg-amber-50 border-2 border-amber-200 p-4 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(notif.enabledForContacts)}
              onChange={(e) => updateNotif('enabledForContacts', e.target.checked)}
              className="w-5 h-5 accent-emerald-700 mt-0.5"
            />
            <div>
              <span className="font-medium text-emerald-950 block">
                Notificar Contactos
              </span>
              <span className="text-xs text-gray-600">
                Habilita el envío de correo cuando ingresa una consulta desde el formulario.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-3 bg-amber-50 border-2 border-amber-200 p-4 rounded-lg cursor-pointer">
            <input
              type="checkbox"
              checked={notif.sendToCustomerEmail !== false}
              onChange={(e) => updateNotif('sendToCustomerEmail', e.target.checked)}
              className="w-5 h-5 accent-emerald-700 mt-0.5"
            />
            <div>
              <span className="font-medium text-emerald-950 block">
                Enviar al Correo Cargado en el Formulario
              </span>
              <span className="text-xs text-gray-600">
                Envía constancia únicamente al correo que la persona haya ingresado opcionalmente.
              </span>
            </div>
          </label>
        </div>

        {/* Destinatario administrativo opcional */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2 border-t border-amber-100">
          <div className="md:col-span-8">
            <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
              Correo Receptor Interno (opcional)
              <InfoTooltip
                title="Copia interna opcional"
                text="Si se ingresa una dirección aquí, recibirá los avisos de las opciones activadas arriba. Si se deja vacío, no se envía copia interna."
              />
            </label>
            <input
              type="email"
              value={notif.adminRecipientEmail || ''}
              onChange={(e) => updateNotif('adminRecipientEmail', e.target.value)}
              placeholder="Dirección de correo opcional para recibir avisos internos"
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <button
              type="button"
              onClick={handleTestEmail}
              disabled={testing}
              className="w-full px-4 py-2.5 rounded-lg border-2 border-emerald-700 text-emerald-800 hover:bg-amber-50 transition-colors text-sm font-medium inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {testing ? 'Enviando...' : 'Probar Envío al Correo Interno'}
            </button>
          </div>
        </div>

        {testResult && (
          <div className="bg-amber-50 border border-amber-300 text-emerald-950 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-700 flex-shrink-0" />
            <span>{testResult}</span>
          </div>
        )}
      </div>

      {/* TEXTOS PERSONALIZABLES PARA VENTAS Y CONTACTOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
          <h3 className="text-xl font-serif text-emerald-900 border-b border-amber-200 pb-2 flex items-center">
            Texto del Correo para Ventas
            <InfoTooltip
              title="Plantilla de venta"
              text="Define el asunto y el mensaje principal que encabeza el correo enviado al registrarse un pedido, antes del resumen automático de productos."
            />
          </h3>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Asunto del Correo de Venta</label>
            <input
              type="text"
              value={notif.salesSubject || ''}
              onChange={(e) => updateNotif('salesSubject', e.target.value)}
              placeholder="Asunto del mensaje para pedidos"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Cuerpo de Texto Personalizado para Ventas
            </label>
            <textarea
              rows={5}
              value={notif.salesCustomText || ''}
              onChange={(e) => updateNotif('salesCustomText', e.target.value)}
              placeholder="Mensaje personalizado que acompaña el detalle de la compra"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
          <h3 className="text-xl font-serif text-emerald-900 border-b border-amber-200 pb-2 flex items-center">
            Texto del Correo para Contactos
            <InfoTooltip
              title="Plantilla de consulta"
              text="Define el asunto y el mensaje principal que encabeza el correo enviado al registrarse una consulta, antes de los datos ingresados."
            />
          </h3>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Asunto del Correo de Contacto</label>
            <input
              type="text"
              value={notif.contactSubject || ''}
              onChange={(e) => updateNotif('contactSubject', e.target.value)}
              placeholder="Asunto del mensaje para consultas"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Cuerpo de Texto Personalizado para Contactos
            </label>
            <textarea
              rows={5}
              value={notif.contactCustomText || ''}
              onChange={(e) => updateNotif('contactCustomText', e.target.value)}
              placeholder="Mensaje personalizado que acompaña los datos de la consulta"
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
