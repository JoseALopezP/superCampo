"use client";
import { useState } from 'react';
import { Upload, Globe, Share2 } from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { uploadOptimizedImage } from '@/lib/imageUtils';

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
      const url = await uploadOptimizedImage(file, 'seo', 1200);
      updateSeo('ogImage', url);
    } catch {
      alert('No se pudo subir la imagen social.');
    } finally {
      setUploadingOg(false);
    }
  };

  const titleLen = (seo.siteTitle || '').length;
  const descLen = (seo.metaDescription || '').length;

  return (
    <div className="space-y-8">
      {/* VISTA PREVIA EN VIVO EN GOOGLE Y WHATSAPP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200">
          <div className="flex items-center gap-2 text-emerald-900 font-serif text-lg mb-3">
            <Globe className="w-5 h-5 text-emerald-700" />
            <span>Vista Previa en Resultados de Google</span>
            <InfoTooltip
              title="Simulador de Fragmento en Google"
              text="Muestra cómo aparecerá Super Campo cuando un productor busque semillas certificadas en Google. Ajustá el título entre 50 y 60 caracteres y la descripción entre 120 y 160 caracteres para evitar cortes."
            />
          </div>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-1">
            <p className="text-xs text-emerald-800 truncate">
              {seo.canonicalUrl || 'https://supercampo.com.ar'}
            </p>
            <p className="text-lg text-blue-800 font-medium leading-snug line-clamp-1">
              {seo.siteTitle || 'Super Campo - Semillas Certificadas'}
            </p>
            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {seo.metaDescription || 'Descripción del sitio en motores de búsqueda.'}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200">
          <div className="flex items-center gap-2 text-emerald-900 font-serif text-lg mb-3">
            <Share2 className="w-5 h-5 text-emerald-700" />
            <span>Vista Previa al Compartir en WhatsApp / Redes</span>
            <InfoTooltip
              align="right"
              title="Tarjeta OpenGraph (WhatsApp, LinkedIn, Facebook)"
              text="Cuando alguien envía el enlace del sitio por WhatsApp o redes sociales, se despliega automáticamente esta tarjeta con foto, título y bajada."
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
                {(seo.canonicalUrl || 'supercampo.com.ar').replace(/^https?:\/\//, '')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* METADATOS PRINCIPALES DE BÚSQUEDA */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-5">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Títulos, Descripciones y Palabras Clave para Google
          <InfoTooltip
            title="Impacto Directo en Ranking y Clics (CTR)"
            text="Al guardar cambios aquí, el servidor Next.js actualiza instantáneamente el código HTML (<title>, <meta description>, canonical y sitemap) para que Google indexe la versión nueva."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-700 flex items-center">
                Título SEO de la Portada
                <InfoTooltip
                  title="Etiqueta <title> Principal"
                  text="Es el factor individual más importante en resultados de búsqueda. Combiná marca + rubro + país/región (ej. 'Super Campo - Semillas Certificadas en Argentina')."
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
              Título SEO de la Tienda (/ventas)
              <InfoTooltip
                title="Posicionamiento Transaccional"
                text="Optimiza la página de ventas para búsquedas con intención de compra directa (ej. 'Comprar Semillas Certificadas Online | Super Campo')."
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
                Meta Descripción de Portada
                <InfoTooltip
                  title="Resumen bajo el enlace en Google"
                  text="Incluí cultivos clave (trigo, maíz, soja, girasol), años de experiencia y envío a todo el país. Ideal entre 120 y 160 caracteres."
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
              Meta Descripción de Tienda (/ventas)
              <InfoTooltip
                title="Resumen de Catálogo Online"
                text="Texto que invita a ingresar directamente al catálogo con precios, stock y compra rápida por WhatsApp."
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
            Palabras Clave Estratégicas (separadas por coma)
            <InfoTooltip
              title="Términos del Sector Agropecuario"
              text="Lista de términos relevantes separados por coma (ej. semillas certificadas, semillas de trigo, semillas de maíz, insumos agrícolas argentina)."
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
              Dominio / URL Canónica Oficial
              <InfoTooltip
                title="Evita Contenido Duplicado y Genera Sitemap"
                text="Colocá el dominio definitivo con https:// (ej. https://supercampo.com.ar). Se usa automáticamente para armar sitemap.xml, robots.txt y etiquetas canonical."
              />
            </label>
            <input
              type="url"
              value={seo.canonicalUrl || ''}
              onChange={(e) => updateSeo('canonicalUrl', e.target.value)}
              placeholder="https://supercampo.com.ar"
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
                Permitir indexación en Google
              </span>
              <InfoTooltip
                align="right"
                title="Control de Robots"
                text="Mantener siempre activado en producción para aparecer en Google. Desactivar únicamente si el sitio está en etapa privada de pruebas. (La ruta /admin siempre permanece oculta para Google)."
              />
            </label>
          </div>
        </div>
      </div>

      {/* TARJETA SOCIAL OPENGRAPH */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Apariencia al Compartir en WhatsApp y Redes (OpenGraph)
          <InfoTooltip
            title="Miniatura al Enviar el Link"
            text="Personalizá qué imagen y texto ven tus clientes cuando les enviás el link de la página por WhatsApp."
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
            <label className="block text-sm text-gray-700 mb-1">Imagen Social (1200x630 recomendado)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={seo.ogImage || ''}
                onChange={(e) => updateSeo('ogImage', e.target.value)}
                className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
              />
              <label className="bg-emerald-800 text-amber-300 px-3 py-2 rounded-lg hover:bg-emerald-900 cursor-pointer inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>{uploadingOg ? 'Subiendo...' : 'Subir'}</span>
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

      {/* DATOS ESTRUCTURADOS SCHEMA.ORG (SEO LOCAL ARGENTINA) */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Ficha Técnica de Negocio Local para Google (Schema.org JSON-LD)
          <InfoTooltip
            title="SEO Local Avanzado"
            text="Estos datos no cambian el diseño visual, pero se insertan en lenguaje estructurado invisible para que Google identifique la ubicación física, razón social, antigüedad y horarios oficiales de la empresa en Argentina."
          />
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Razón Social / Nombre Legal</label>
            <input
              type="text"
              value={schema.legalName || ''}
              onChange={(e) => updateSchema('legalName', e.target.value)}
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Año de Fundación</label>
            <input
              type="text"
              value={schema.foundingYear || ''}
              onChange={(e) => updateSchema('foundingYear', e.target.value)}
              placeholder="1992"
              className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Horario Estructurado
              <InfoTooltip
                title="Formato Estándar Schema.org"
                text="Ejemplo: 'Mo-Fr 08:00-18:00, Sa 08:00-13:00' (Lunes a Viernes 8 a 18, Sábados 8 a 13)."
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
            <label className="block text-sm text-gray-700 mb-1">Calle / Ruta y Km</label>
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
