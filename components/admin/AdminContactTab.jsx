"use client";
import { useState } from 'react';
import { Plus, X, ArrowUp, ArrowDown } from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';

export function AdminContactTab({ draft, setDraft }) {
  const [newMethod, setNewMethod] = useState('');
  const [newProvince, setNewProvince] = useState('');

  const updateBrand = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      brand: {
        ...prev.brand,
        [field]: value,
      },
    }));
  };

  const updateContact = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
  };

  const methods = draft.contact?.contactMethods || [];
  const provinces = draft.contact?.provinces || [];

  const handleAddMethod = () => {
    const trimmed = newMethod.trim();
    if (!trimmed || methods.includes(trimmed)) return;
    updateContact('contactMethods', [...methods, trimmed]);
    setNewMethod('');
  };

  const handleRemoveMethod = (method) => {
    if (methods.length <= 1) {
      alert('Debe existir al menos un medio de contacto habilitado.');
      return;
    }
    updateContact(
      'contactMethods',
      methods.filter((m) => m !== method)
    );
  };

  const handleMoveMethod = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= methods.length) return;
    const copy = [...methods];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateContact('contactMethods', copy);
  };

  const handleAddProvince = () => {
    const trimmed = newProvince.trim();
    if (!trimmed || provinces.includes(trimmed)) return;
    updateContact('provinces', [...provinces, trimmed]);
    setNewProvince('');
  };

  const handleRemoveProvince = (prov) => {
    if (provinces.length <= 1) return;
    updateContact(
      'provinces',
      provinces.filter((p) => p !== prov)
    );
  };

  return (
    <div className="space-y-8">
      {/* MEDIOS DE CONTACTO ADMITIDOS POR EL ADMIN */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-emerald-300 space-y-5">
        <div className="border-b border-amber-200 pb-3">
          <h2 className="text-2xl font-serif text-emerald-900 flex items-center">
            Medios de Contacto Admitidos en el Formulario
            <InfoTooltip
              title="Lista Desplegable Dinámica para el Cliente"
              text="Escribí aquí todos los canales por los que admitís responder consultas (ej. WhatsApp, Llamada telefónica, Correo electrónico, Videollamada, Telegram). Esos ítems generan automáticamente la lista desplegable 'Medio de contacto preferido' en la portada."
            />
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            El primer medio de la lista aparecerá preseleccionado por defecto para los visitantes.
          </p>
        </div>

        <div className="space-y-2 max-w-xl">
          {methods.map((method, idx) => (
            <div
              key={method}
              className="flex items-center justify-between bg-amber-50 border-2 border-amber-200 rounded-lg px-4 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-emerald-800 text-amber-300 text-xs font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="font-medium text-emerald-950">{method}</span>
                {idx === 0 && (
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    Principal
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveMethod(idx, -1)}
                  className="p-1.5 text-gray-600 hover:bg-amber-200/60 rounded disabled:opacity-30"
                  title="Subir prioridad"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === methods.length - 1}
                  onClick={() => handleMoveMethod(idx, 1)}
                  className="p-1.5 text-gray-600 hover:bg-amber-200/60 rounded disabled:opacity-30"
                  title="Bajar prioridad"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveMethod(method)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded ml-1"
                  title="Quitar medio de contacto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 max-w-xl">
          <input
            type="text"
            value={newMethod}
            onChange={(e) => setNewMethod(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddMethod();
              }
            }}
            placeholder="Agregar medio admitido (ej. WhatsApp, Llamada por la mañana, Email...)"
            className="flex-1 px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
          />
          <button
            type="button"
            onClick={handleAddMethod}
            className="bg-emerald-700 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-1.5 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            Agregar Medio
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-amber-100">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Título Sección Contacto</label>
            <input
              type="text"
              value={draft.contact?.title || ''}
              onChange={(e) => updateContact('title', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Título de la Tarjeta del Formulario</label>
            <input
              type="text"
              value={draft.contact?.formTitle || ''}
              onChange={(e) => updateContact('formTitle', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-1">Subtítulo de Contacto</label>
            <input
              type="text"
              value={draft.contact?.subtitle || ''}
              onChange={(e) => updateContact('subtitle', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Mensaje de Confirmación al Enviar Consulta
              <InfoTooltip
                title="Respuesta Inmediata en Pantalla"
                text="Mensaje que ve la persona apenas envía sus datos en el formulario de la portada."
              />
            </label>
            <input
              type="text"
              value={draft.contact?.successMessage || ''}
              onChange={(e) => updateContact('successMessage', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* IDENTIDAD Y DATOS COMERCIALES (HEADER, CONTACTO, WHATSAPP DE VENTAS, FOOTER) */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Identidad Comercial, WhatsApp de Pedidos y Pie de Página
          <InfoTooltip
            title="Datos Unificados en Toda la Web"
            text="Se actualizan simultáneamente en la barra superior, sección Contacto, cierre de pedidos por WhatsApp, pie de página y ficha de Google."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Nombre de la Empresa</label>
            <input
              type="text"
              value={draft.brand?.name || ''}
              onChange={(e) => updateBrand('name', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Lema / Bajada del Logo</label>
            <input
              type="text"
              value={draft.brand?.tagline || ''}
              onChange={(e) => updateBrand('tagline', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              WhatsApp Receptor de Pedidos *
              <InfoTooltip
                align="right"
                title="Formato Internacional sin '+' ni espacios"
                text="Número al que llegarán las órdenes de compra de /ventas y /carrito. Ejemplo para Argentina: 5491145678900 (54 + 9 + código de área + número)."
              />
            </label>
            <input
              type="text"
              value={draft.brand?.whatsappNumber || ''}
              onChange={(e) => updateBrand('whatsappNumber', e.target.value)}
              placeholder="5491145678900"
              className="w-full px-4 py-2 border-2 border-emerald-400 bg-emerald-50/30 rounded-lg focus:border-emerald-700 focus:outline-none font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Teléfono Principal (Header y Contacto)</label>
            <input
              type="text"
              value={draft.brand?.primaryPhone || ''}
              onChange={(e) => updateBrand('primaryPhone', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Teléfono Secundario / 0800</label>
            <input
              type="text"
              value={draft.brand?.secondaryPhone || ''}
              onChange={(e) => updateBrand('secondaryPhone', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Email Institucional</label>
            <input
              type="email"
              value={draft.brand?.primaryEmail || ''}
              onChange={(e) => updateBrand('primaryEmail', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Email de Ventas</label>
            <input
              type="email"
              value={draft.brand?.salesEmail || ''}
              onChange={(e) => updateBrand('salesEmail', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Dirección (Línea 1)</label>
            <input
              type="text"
              value={draft.brand?.addressLine1 || ''}
              onChange={(e) => updateBrand('addressLine1', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Localidad y Provincia (Línea 2)</label>
            <input
              type="text"
              value={draft.brand?.addressLine2 || ''}
              onChange={(e) => updateBrand('addressLine2', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Horario Días Hábiles</label>
            <input
              type="text"
              value={draft.brand?.scheduleWeekdays || ''}
              onChange={(e) => updateBrand('scheduleWeekdays', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Horario Sábados</label>
            <input
              type="text"
              value={draft.brand?.scheduleSaturday || ''}
              onChange={(e) => updateBrand('scheduleSaturday', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Enlace Facebook (opcional)</label>
            <input
              type="url"
              value={draft.brand?.facebookUrl || ''}
              onChange={(e) => updateBrand('facebookUrl', e.target.value)}
              placeholder="https://facebook.com/..."
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Enlace Instagram (opcional)</label>
            <input
              type="url"
              value={draft.brand?.instagramUrl || ''}
              onChange={(e) => updateBrand('instagramUrl', e.target.value)}
              placeholder="https://instagram.com/..."
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Enlace LinkedIn (opcional)</label>
            <input
              type="url"
              value={draft.brand?.linkedinUrl || ''}
              onChange={(e) => updateBrand('linkedinUrl', e.target.value)}
              placeholder="https://linkedin.com/company/..."
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Resumen en Pie de Página</label>
            <input
              type="text"
              value={draft.brand?.footerDescription || ''}
              onChange={(e) => updateBrand('footerDescription', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Línea de Derechos Reservados</label>
            <input
              type="text"
              value={draft.brand?.copyrightText || ''}
              onChange={(e) => updateBrand('copyrightText', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* LISTA DE PROVINCIAS EN FORMULARIOS */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-xl font-serif text-emerald-900 flex items-center">
          Provincias en Desplegables de Contacto y Compra ({provinces.length})
          <InfoTooltip
            title="Selector de Provincia Unificado"
            text="Define las provincias disponibles para elegir tanto en el formulario de consulta como en los datos de despacho del carrito."
          />
        </h2>
        <div className="flex flex-wrap gap-2">
          {provinces.map((prov) => (
            <span
              key={prov}
              className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-emerald-950 px-3 py-1 rounded-full text-sm"
            >
              {prov}
              {provinces.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveProvince(prov)}
                  className="text-red-600 hover:text-red-800"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </span>
          ))}
        </div>
        <div className="flex gap-2 max-w-md">
          <input
            type="text"
            value={newProvince}
            onChange={(e) => setNewProvince(e.target.value)}
            placeholder="Agregar provincia..."
            className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddProvince}
            className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 text-sm"
          >
            Agregar
          </button>
        </div>
      </div>
    </div>
  );
}
