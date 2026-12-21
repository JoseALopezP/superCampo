"use client";
import { useState } from 'react';
import { Plus, X, ArrowUp, ArrowDown, Upload, RotateCcw, Sprout } from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { uploadOptimizedImage, IMAGE_PRESETS } from '@/lib/imageUtils';

export function AdminContactTab({ draft, setDraft }) {
  const [newMethod, setNewMethod] = useState('');
  const [newProvince, setNewProvince] = useState('');
  const [uploadingIcon, setUploadingIcon] = useState(false);
  const [iconNotice, setIconNotice] = useState('');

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

  const handleIconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingIcon(true);
    setIconNotice('');
    try {
      const url = await uploadOptimizedImage(file, 'brand', 'icon');
      updateBrand('logoIconUrl', url);
      setIconNotice(`Ícono ajustado automáticamente a ${IMAGE_PRESETS.icon.label} WebP.`);
    } catch (err) {
      alert(err?.message || 'No se pudo procesar la imagen del ícono.');
    } finally {
      setUploadingIcon(false);
    }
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
      {/* ÍCONO DE MARCA Y PESTAÑA DEL NAVEGADOR */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Ícono de Marca y Pestaña del Navegador
          <InfoTooltip
            title="Logo e ícono de pestaña"
            text="Actualiza simultáneamente el símbolo visible junto al nombre en cabecera, portada y pie de página, así como el ícono que muestra la pestaña del navegador."
          />
        </h2>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="bg-emerald-800 p-4 rounded-lg border-2 border-amber-400 flex items-center justify-center w-20 h-20 flex-shrink-0">
            {draft.brand?.logoIconUrl ? (
              <img
                src={draft.brand.logoIconUrl}
                alt="Vista previa del ícono"
                className="w-12 h-12 object-contain"
              />
            ) : (
              <Sprout className="w-12 h-12 text-amber-400" />
            )}
          </div>

          <div className="flex-1 space-y-2 w-full">
            <p className="text-sm text-gray-700">
              Formato objetivo automático: <strong>{IMAGE_PRESETS.icon.label}</strong> (proporción cuadrada con transparencia conservada).
            </p>
            <div className="flex flex-wrap gap-3 items-center">
              <label className="bg-emerald-800 text-amber-300 px-4 py-2.5 rounded-lg hover:bg-emerald-900 transition-colors cursor-pointer inline-flex items-center gap-2 text-sm">
                <Upload className="w-4 h-4" />
                <span>{uploadingIcon ? 'Redimensionando...' : 'Subir Nuevo Ícono'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleIconUpload}
                  className="hidden"
                />
              </label>

              {draft.brand?.logoIconUrl && (
                <button
                  type="button"
                  onClick={() => {
                    updateBrand('logoIconUrl', '');
                    setIconNotice('');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 text-sm inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restaurar Ícono Base
                </button>
              )}
            </div>
            {iconNotice && <p className="text-xs text-emerald-800">{iconNotice}</p>}
          </div>
        </div>
      </div>

      {/* MEDIOS DE CONTACTO ADMITIDOS POR EL ADMIN */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-emerald-300 space-y-5">
        <div className="border-b border-amber-200 pb-3">
          <h2 className="text-2xl font-serif text-emerald-900 flex items-center">
            Medios de Contacto Admitidos en el Formulario
            <InfoTooltip
              title="Desplegable de preferencia"
              text="Lista de canales de comunicación aceptados por administración que conforman el menú desplegable del formulario público de consultas."
            />
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            El primer canal de la lista aparece preseleccionado por defecto en la portada.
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
            placeholder="Nombre del canal de contacto a incorporar"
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
                title="Texto posterior al envío"
                text="Aviso visible en pantalla cuando el visitante completa y envía sus datos de contacto."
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

      {/* IDENTIDAD Y DATOS COMERCIALES */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Identidad Comercial, WhatsApp y Pie de Página
          <InfoTooltip
            title="Información de contacto global"
            text="Datos utilizados en la barra superior, bloque de contacto, redirección a WhatsApp, pie de página y metadatos del sitio."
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
            <label className="block text-sm text-gray-700 mb-1">Bajada del Logo</label>
            <input
              type="text"
              value={draft.brand?.tagline || ''}
              onChange={(e) => updateBrand('tagline', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Número de WhatsApp Comercial *
              <InfoTooltip
                align="right"
                title="Destino de pedidos y clic superior"
                text="Número en formato numérico internacional completo sin signos ni espacios al que dirigen el teléfono del encabezado y las órdenes de venta."
              />
            </label>
            <input
              type="text"
              value={draft.brand?.whatsappNumber || ''}
              onChange={(e) => updateBrand('whatsappNumber', e.target.value)}
              placeholder="Código de país + área + número sin espacios"
              className="w-full px-4 py-2 border-2 border-emerald-400 bg-emerald-50/30 rounded-lg focus:border-emerald-700 focus:outline-none font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Teléfono Visible (abre WhatsApp al hacer clic)
            </label>
            <input
              type="text"
              value={draft.brand?.primaryPhone || ''}
              onChange={(e) => updateBrand('primaryPhone', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Teléfono Secundario</label>
            <input
              type="text"
              value={draft.brand?.secondaryPhone || ''}
              onChange={(e) => updateBrand('secondaryPhone', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Correo Principal</label>
            <input
              type="email"
              value={draft.brand?.primaryEmail || ''}
              onChange={(e) => updateBrand('primaryEmail', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Correo de Ventas</label>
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
            <label className="block text-sm text-gray-700 mb-1">Horario Principal</label>
            <input
              type="text"
              value={draft.brand?.scheduleWeekdays || ''}
              onChange={(e) => updateBrand('scheduleWeekdays', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Horario Complementario</label>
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
              placeholder="URL completa del perfil"
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Enlace Instagram (opcional)</label>
            <input
              type="url"
              value={draft.brand?.instagramUrl || ''}
              onChange={(e) => updateBrand('instagramUrl', e.target.value)}
              placeholder="URL completa del perfil"
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Enlace LinkedIn (opcional)</label>
            <input
              type="url"
              value={draft.brand?.linkedinUrl || ''}
              onChange={(e) => updateBrand('linkedinUrl', e.target.value)}
              placeholder="URL completa del perfil"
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
            title="Listado geográfico"
            text="Opciones disponibles en el selector de provincia tanto del formulario de contacto como del cierre de pedido."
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
            placeholder="Nombre de provincia a agregar"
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
