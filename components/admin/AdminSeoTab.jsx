"use client";
import { useState } from 'react';
import { Upload, Globe, Share2 } from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { uploadOptimizedImage, IMAGE_PRESETS } from '@/lib/imageUtils';

export function AdminSeoTab({ draft, setDraft }) {
  const [uploadingOg, setUploadingOg] = useState(false);

  const seo = draft.seo || {};
  const schema = seo.businessSchema || {};

  const updateSeo = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [field]: value,
      },
    }));
  };

  const updateSchema = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        businessSchema: {
          ...(prev.seo?.businessSchema || {}),
          [field]: value,
        },
      },
    }));
  };

  const handleOgUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingOg(true);
    try {
      const url = await uploadOptimizedImage(file, 'seo', 'og');
      updateSeo('ogImage', url);
    } catch (err) {
      alert(err?.message || 'No se pudo subir la imagen.');
    } finally {
      setUploadingOg(false);
    }
  };

  const titleLen = (seo.siteTitle || '').length;
  const descLen = (seo.metaDescription || '').length;

  return (
    <div className="space-y-8">
      {/* VISTA PREVIA EN BUSCADOR Y WHATSAPP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200">
          <div className="flex items-center gap-2 text-emerald-900 font-serif text-lg mb-3">
            <Globe className="w-5 h-5 text-emerald-700" />
            <span>Vista Previa en Buscadores</span>
            <InfoTooltip
              title="Apariencia en búsquedas"
              text="Muestra cómo ven los potenciales clientes el título y la descripción de la empresa en los resultados de búsqueda."
            />
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-1">
            <p className="text-xs text-emerald-800 truncate">
              {seo.canonicalUrl || 'https://tudominio.com.ar'}
            </p>
            <p className="text-lg text-blue-800 font-medium leading-snug line-clamp-1">
              {seo.siteTitle || 'Título de la página principal'}
            </p>
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {seo.metaDescription || 'Descripción breve en resultados de búsqueda.'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200">
          <div className="flex items-center gap-2 text-emerald-900 font-serif text-lg mb-3">
            <Share2 className="w-5 h-5 text-emerald-700" />
            <span>Vista Previa en WhatsApp y Redes</span>
            <InfoTooltip
              align="right"
              title="Tarjeta al compartir"
              text="Miniatura que aparece automáticamente cuando se envía el enlace de la página por WhatsApp o redes sociales."
            />
          </div>
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg overflow-hidden flex items-center gap-3 p-3">
            <ImageWithFallback
              src={seo.ogImage}
              alt={seo.ogTitle}
              className="w-20 h-20 object-cover rounded flex-shrink-0 border border-amber-200"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-emerald-950 truncate">
                {seo.ogTitle || seo.siteTitle}
              </p>
              <p className="text-xs text-gray-600 line-clamp-2 mt-0.5">
                {seo.ogDescription || seo.metaDescription}
              </p>
              <p className="text-[11px] text-emerald-700 mt-1 truncate">
                {(seo.canonicalUrl || 'tudominio.com.ar').replace(/^https?:\/\//, '')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* TEXTOS PARA BUSCADORES */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-5">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Información para Buscadores
          <InfoTooltip
            title="Presencia en búsquedas"
            text="Define los títulos, resúmenes y términos clave con los que los buscadores presentan el sitio a nuevos clientes."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-700 flex items-center">
                Título de Portada en Buscadores
                <InfoTooltip
                  title="Título principal"
                  text="Encabezado azul que aparece en resultados de búsqueda; extensión sugerida entre 50 y 60 caracteres."
                />
              </label>
              <span
                className={`text-xs font-medium ${
                  titleLen >= 35 && titleLen <= 65 ? 'text-emerald-700' : 'text-amber-600'
                }`}
              >
                {titleLen}/60 caract.
              </span>
            </div>
            <input
              type="text"
              value={seo.siteTitle || ''}
              onChange={(e) => updateSeo('siteTitle', e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Título de la Tienda en Buscadores
              <InfoTooltip
                title="Título de ventas"
                text="Encabezado con el que aparece la sección de catálogo online en resultados de búsqueda."
              />
            </label>
            <input
              type="text"
              value={seo.shopTitle || ''}
              onChange={(e) => updateSeo('shopTitle', e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-700 flex items-center">
                Descripción de Portada en Buscadores
                <InfoTooltip
                  title="Resumen de inicio"
                  text="Texto breve visible debajo del título en resultados de búsqueda; extensión sugerida entre 120 y 160 caracteres."
                />
              </label>
              <span
                className={`text-xs font-medium ${
                  descLen >= 110 && descLen <= 165 ? 'text-emerald-700' : 'text-amber-600'
                }`}
              >
                {descLen}/160 caract.
              </span>
            </div>
            <textarea
              rows={3}
              value={seo.metaDescription || ''}
              onChange={(e) => updateSeo('metaDescription', e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Descripción de la Tienda en Buscadores
              <InfoTooltip
                title="Resumen del catálogo"
                text="Texto descriptivo que acompaña el enlace directo a la página de ventas online."
              />
            </label>
            <textarea
              rows={3}
              value={seo.shopMetaDescription || ''}
              onChange={(e) => updateSeo('shopMetaDescription', e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1 flex items-center">
            Palabras Clave (separadas por coma)
            <InfoTooltip
              title="Términos de búsqueda"
              text="Palabras y frases relacionadas con los productos y la ubicación del negocio separadas por comas."
            />
          </label>
          <input
            type="text"
            value={seo.keywords || ''}
            onChange={(e) => updateSeo('keywords', e.target.value)}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-7">
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Dirección Web Oficial del Sitio
              <InfoTooltip
                title="Dominio principal"
                text="Dirección web completa del comercio comenzando con https://."
              />
            </label>
            <input
              type="url"
              value={seo.canonicalUrl || ''}
              onChange={(e) => updateSeo('canonicalUrl', e.target.value)}
              placeholder="Dirección oficial del sitio con https://"
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-5 pt-4">
            <label className="inline-flex items-center gap-2.5 cursor-pointer bg-amber-50 border border-amber-200 px-4 py-2.5 rounded-lg">
              <input
                type="checkbox"
                checked={seo.robotsIndex !== false}
                onChange={(e) => updateSeo('robotsIndex', e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
              <span className="text-sm font-medium text-emerald-950">
                Mostrar sitio en buscadores
              </span>
              <InfoTooltip
                align="right"
                title="Visibilidad pública"
                text="Permite que el sitio aparezca en los resultados de búsqueda."
              />
            </label>
          </div>
        </div>
      </div>

      {/* TARJETA AL COMPARTIR ENLACE */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Apariencia al Compartir el Enlace
          <InfoTooltip
            title="Vista previa en mensajes"
            text="Configura la imagen, el título y el resumen que ven tus contactos al compartirles el enlace del sitio."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Título al Compartir</label>
            <input
              type="text"
              value={seo.ogTitle || ''}
              onChange={(e) => updateSeo('ogTitle', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">
              Imagen al Compartir ({IMAGE_PRESETS.og.label})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={seo.ogImage || ''}
                onChange={(e) => updateSeo('ogImage', e.target.value)}
                className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
              />
              <label className="bg-emerald-800 text-amber-300 px-3 py-2 rounded-lg hover:bg-emerald-900 cursor-pointer inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>{uploadingOg ? 'Ajustando...' : 'Subir'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleOgUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-700 mb-1">Descripción al Compartir</label>
            <textarea
              rows={2}
              value={seo.ogDescription || ''}
              onChange={(e) => updateSeo('ogDescription', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>

      {/* FICHA COMERCIAL DEL NEGOCIO */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Ficha Comercial para Buscadores
          <InfoTooltip
            title="Identificación comercial"
            text="Datos oficiales de razón social y ubicación física utilizados por los buscadores para ubicar regionalmente a la empresa."
          />
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Razón Social / Denominación Legal</label>
            <input
              type="text"
              value={schema.legalName || ''}
              onChange={(e) => updateSchema('legalName', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Año de Inicio</label>
            <input
              type="text"
              value={schema.foundingYear || ''}
              onChange={(e) => updateSchema('foundingYear', e.target.value)}
              placeholder="Año en cuatro dígitos"
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Franja Horaria Comercial
              <InfoTooltip
                title="Horario comercial"
                text="Días y horarios habituales de atención informados a los buscadores."
              />
            </label>
            <input
              type="text"
              value={schema.openingHours || ''}
              onChange={(e) => updateSchema('openingHours', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Dirección Postal</label>
            <input
              type="text"
              value={schema.streetAddress || ''}
              onChange={(e) => updateSchema('streetAddress', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Ciudad / Localidad</label>
            <input
              type="text"
              value={schema.locality || ''}
              onChange={(e) => updateSchema('locality', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Provincia</label>
              <input
                type="text"
                value={schema.region || ''}
                onChange={(e) => updateSchema('region', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Cód. Postal</label>
              <input
                type="text"
                value={schema.postalCode || ''}
                onChange={(e) => updateSchema('postalCode', e.target.value)}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
