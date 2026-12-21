"use client";
import { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  Edit2,
  Check,
  X,
} from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { SHOWCASE_ICON_OPTIONS } from '@/lib/iconMap';
import { uploadOptimizedImage } from '@/lib/imageUtils';

const EMPTY_SAMPLE = {
  name: '',
  description: '',
  image: '',
  imageAlt: '',
  icon: 'Wheat',
  categoryFilter: '',
};

export function AdminLandingTab({ draft, setDraft }) {
  const [uploadingField, setUploadingField] = useState('');
  const [sampleForm, setSampleForm] = useState(EMPTY_SAMPLE);
  const [editingSampleId, setEditingSampleId] = useState(null);
  const [addingSample, setAddingSample] = useState(false);
  const [newRegion, setNewRegion] = useState({ name: '', coverage: '100%' });

  const updateSection = (section, field, value) => {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleUploadSectionImage = async (e, section, field, maxWidth = 1400) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = `${section}.${field}`;
    setUploadingField(key);
    try {
      const url = await uploadOptimizedImage(file, 'landing', maxWidth);
      updateSection(section, field, url);
    } catch {
      alert('Error al optimizar o subir la imagen.');
    } finally {
      setUploadingField('');
    }
  };

  const handleUploadSampleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField('sample');
    try {
      const url = await uploadOptimizedImage(file, 'showcase', 900);
      setSampleForm((prev) => ({ ...prev, image: url }));
    } catch {
      alert('Error al procesar la imagen de la muestra.');
    } finally {
      setUploadingField('');
    }
  };

  const samples = draft.showcase?.items || [];

  const handleSaveSample = (e) => {
    e.preventDefault();
    if (editingSampleId) {
      updateSection(
        'showcase',
        'items',
        samples.map((item) =>
          item.id === editingSampleId ? { ...item, ...sampleForm } : item
        )
      );
    } else {
      updateSection('showcase', 'items', [
        ...samples,
        { ...sampleForm, id: `sample-${Date.now()}` },
      ]);
    }
    setSampleForm(EMPTY_SAMPLE);
    setEditingSampleId(null);
    setAddingSample(false);
  };

  const handleEditSample = (item) => {
    setAddingSample(false);
    setEditingSampleId(item.id);
    setSampleForm({
      name: item.name || '',
      description: item.description || '',
      image: item.image || '',
      imageAlt: item.imageAlt || '',
      icon: item.icon || 'Wheat',
      categoryFilter: item.categoryFilter || '',
    });
  };

  const handleDeleteSample = (id) => {
    if (!confirm('¿Quitar esta muestra del carrusel de la portada?')) return;
    updateSection(
      'showcase',
      'items',
      samples.filter((i) => i.id !== id)
    );
  };

  const handleMoveSample = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= samples.length) return;
    const copy = [...samples];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateSection('showcase', 'items', copy);
  };

  const handleUpdateAboutValue = (index, field, value) => {
    const nextValues = [...(draft.about?.values || [])];
    nextValues[index] = { ...nextValues[index], [field]: value };
    updateSection('about', 'values', nextValues);
  };

  const handleUpdateCoverageFeature = (index, field, value) => {
    const nextFeatures = [...(draft.coverage?.features || [])];
    nextFeatures[index] = { ...nextFeatures[index], [field]: value };
    updateSection('coverage', 'features', nextFeatures);
  };

  const regions = draft.coverage?.regions || [];

  const handleAddRegion = () => {
    if (!newRegion.name.trim()) return;
    updateSection('coverage', 'regions', [
      ...regions,
      {
        id: `reg-${Date.now()}`,
        name: newRegion.name.trim(),
        coverage: newRegion.coverage.trim() || '100%',
      },
    ]);
    setNewRegion({ name: '', coverage: '100%' });
  };

  const handleRemoveRegion = (id) => {
    updateSection(
      'coverage',
      'regions',
      regions.filter((r) => r.id !== id)
    );
  };

  return (
    <div className="space-y-8">
      {/* 1. HERO PRINCIPAL */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Portada Principal (Banner Hero)
          <InfoTooltip
            title="Primera Impresión y H1 Principal"
            text="Es el bloque superior a pantalla ancha apenas entra un visitante. El título aquí funciona como encabezado H1 principal de la página de inicio para Google."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Título Principal (H1)
              <InfoTooltip
                title="Título Central"
                text="Nombre de marca o titular principal del Hero (por defecto 'Super Campo')."
              />
            </label>
            <input
              type="text"
              value={draft.hero?.title || ''}
              onChange={(e) => updateSection('hero', 'title', e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Subtítulo Destacado
              <InfoTooltip
                title="Frase de Propuesta de Valor"
                text="Aparece en tono ámbar claro justo debajo del título principal."
              />
            </label>
            <input
              type="text"
              value={draft.hero?.subtitle || ''}
              onChange={(e) => updateSection('hero', 'subtitle', e.target.value)}
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">Párrafo Descriptivo del Hero</label>
          <textarea
            rows={2}
            value={draft.hero?.description || ''}
            onChange={(e) => updateSection('hero', 'description', e.target.value)}
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-8 space-y-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1 flex items-center">
                Imagen de Fondo del Hero
                <InfoTooltip
                  title="Imagen panorámica optimizada"
                  text="Se recomienda una foto horizontal de campo o cultivo. Al subirla desde tu PC se convierte automáticamente a WebP de alta definición y bajo peso."
                />
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draft.hero?.backgroundImage || ''}
                  onChange={(e) => updateSection('hero', 'backgroundImage', e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
                />
                <label className="bg-emerald-800 text-amber-300 px-4 py-2 rounded-lg hover:bg-emerald-900 transition-colors cursor-pointer inline-flex items-center gap-2 text-sm whitespace-nowrap">
                  <Upload className="w-4 h-4" />
                  <span>
                    {uploadingField === 'hero.backgroundImage' ? 'Subiendo...' : 'Subir Imagen'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleUploadSectionImage(e, 'hero', 'backgroundImage', 1600)
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1 flex items-center">
                Texto Alternativo de la Imagen (Alt SEO)
                <InfoTooltip
                  title="Accesibilidad y Google Imágenes"
                  text="Describe brevemente qué muestra la fotografía para que los buscadores entiendan el contenido visual (ej. 'Campo argentino de trigo al amanecer')."
                />
              </label>
              <input
                type="text"
                value={draft.hero?.imageAlt || ''}
                onChange={(e) => updateSection('hero', 'imageAlt', e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs text-gray-500 mb-1">Vista previa actual:</p>
            <ImageWithFallback
              src={draft.hero?.backgroundImage}
              alt={draft.hero?.imageAlt}
              className="w-full h-32 object-cover rounded-lg border-2 border-amber-200"
            />
          </div>
        </div>
      </div>

      {/* 2. LISTA DE MUESTRAS / CARRUSEL DE LA PORTADA */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200 pb-3">
          <div>
            <h2 className="text-2xl font-serif text-emerald-900 flex items-center">
              Carrusel y Lista de Muestras en Portada ({samples.length})
              <InfoTooltip
                title="Vitrina Destacada en la Página Principal"
                text="Controla las tarjetas del carrusel 'Nuestros Productos' en la portada. Podés agregar nuevas muestras, quitar las que no quieras exhibir, cambiarles el orden, foto, ícono y vincularlas con un cultivo de /ventas."
              />
            </h2>
            <p className="text-sm text-gray-600">
              Si dejás 4 o más muestras se activa el carrusel deslizable; con 1 a 3 muestras se adapta en grilla centrada.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingSampleId(null);
              setSampleForm(EMPTY_SAMPLE);
              setAddingSample(true);
            }}
            className="bg-emerald-700 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-2 self-start"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            Agregar Muestra
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Título de la Sección</label>
            <input
              type="text"
              value={draft.showcase?.sectionTitle || ''}
              onChange={(e) => updateSection('showcase', 'sectionTitle', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Subtítulo</label>
            <input
              type="text"
              value={draft.showcase?.sectionSubtitle || ''}
              onChange={(e) => updateSection('showcase', 'sectionSubtitle', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1 flex items-center">
              Texto del Botón de Tarjeta
              <InfoTooltip
                title="Llamado a la Acción"
                text="Texto del botón verde inferior en cada muestra del carrusel (ej. 'Más Información' o 'Ver en Tienda'). Lleva directo a /ventas."
              />
            </label>
            <input
              type="text"
              value={draft.showcase?.ctaText || ''}
              onChange={(e) => updateSection('showcase', 'ctaText', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {(addingSample || editingSampleId !== null) && (
          <form
            onSubmit={handleSaveSample}
            className="bg-amber-50/80 border-2 border-emerald-300 rounded-lg p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
              <h3 className="text-lg font-serif text-emerald-900">
                {editingSampleId ? 'Editar Muestra de Portada' : 'Nueva Muestra para Portada'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setAddingSample(false);
                  setEditingSampleId(null);
                }}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Título de la Muestra *</label>
                <input
                  type="text"
                  required
                  value={sampleForm.name}
                  onChange={(e) => setSampleForm({ ...sampleForm, name: e.target.value })}
                  placeholder="Ej: Semillas de Sorgo"
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Ícono Decorativo
                  <InfoTooltip
                    title="Medalla Superior Derecha"
                    text="Ícono circular verde y ámbar que se superpone arriba a la derecha en la fotografía de la muestra."
                  />
                </label>
                <select
                  value={sampleForm.icon}
                  onChange={(e) => setSampleForm({ ...sampleForm, icon: e.target.value })}
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                >
                  {SHOWCASE_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Filtro de Cultivo en /ventas
                  <InfoTooltip
                    title="Conexión Directa con la Tienda"
                    text="Si escribís el nombre de la categoría (ej. 'Trigo'), al hacer clic en 'Más Información' abrirá /ventas filtrando automáticamente ese cultivo."
                  />
                </label>
                <input
                  type="text"
                  value={sampleForm.categoryFilter}
                  onChange={(e) =>
                    setSampleForm({ ...sampleForm, categoryFilter: e.target.value })
                  }
                  placeholder="Ej: Trigo (opcional)"
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Descripción Breve *</label>
              <textarea
                rows={2}
                required
                value={sampleForm.description}
                onChange={(e) => setSampleForm({ ...sampleForm, description: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Imagen (URL o Subida)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={sampleForm.image}
                    onChange={(e) => setSampleForm({ ...sampleForm, image: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none text-sm"
                  />
                  <label className="bg-emerald-800 text-amber-300 px-3 py-2 rounded-lg hover:bg-emerald-900 cursor-pointer inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingField === 'sample' ? 'Subiendo...' : 'Subir'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadSampleImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">
                  Texto Alternativo SEO (Alt)
                </label>
                <input
                  type="text"
                  value={sampleForm.imageAlt}
                  onChange={(e) => setSampleForm({ ...sampleForm, imageAlt: e.target.value })}
                  placeholder="Descripción breve de la foto para Google"
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-emerald-700 text-white px-5 py-2 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-2 text-sm"
              >
                <Check className="w-4 h-4" />
                {editingSampleId ? 'Actualizar Muestra' : 'Agregar a la Portada'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingSample(false);
                  setEditingSampleId(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {samples.map((item, idx) => (
            <div
              key={item.id}
              className="flex gap-4 p-4 rounded-lg border-2 border-amber-200 bg-amber-50/30 items-center"
            >
              <ImageWithFallback
                src={item.image}
                alt={item.imageAlt || item.name}
                className="w-20 h-20 rounded-lg object-cover border border-amber-300 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-serif text-lg text-emerald-900 truncate">{item.name}</h4>
                <p className="text-xs text-gray-600 line-clamp-2">{item.description}</p>
                {item.categoryFilter && (
                  <span className="inline-block mt-1 text-xs bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                    Filtro: {item.categoryFilter}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveSample(idx, -1)}
                    className="p-1.5 rounded bg-white border border-gray-200 text-gray-700 hover:bg-amber-100 disabled:opacity-30"
                    title="Mover antes"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === samples.length - 1}
                    onClick={() => handleMoveSample(idx, 1)}
                    className="p-1.5 rounded bg-white border border-gray-200 text-gray-700 hover:bg-amber-100 disabled:opacity-30"
                    title="Mover después"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleEditSample(item)}
                    className="p-1.5 rounded bg-white border border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                    title="Editar muestra"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSample(item.id)}
                    className="p-1.5 rounded bg-white border border-red-200 text-red-600 hover:bg-red-50"
                    title="Quitar de la portada"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. SOBRE NOSOTROS */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Sección &ldquo;Sobre Nosotros&rdquo;
          <InfoTooltip
            title="Historia, Valores e Imagen Institucional"
            text="Transmite trayectoria y respaldo al productor. Todo lo que edites aquí actualiza el bloque institucional de la portada."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Título de Sección</label>
            <input
              type="text"
              value={draft.about?.title || ''}
              onChange={(e) => updateSection('about', 'title', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Número de Insignia (ej. 30+)</label>
            <input
              type="text"
              value={draft.about?.badgeNumber || ''}
              onChange={(e) => updateSection('about', 'badgeNumber', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Texto de Insignia</label>
            <input
              type="text"
              value={draft.about?.badgeText || ''}
              onChange={(e) => updateSection('about', 'badgeText', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Primer Párrafo</label>
            <textarea
              rows={4}
              value={draft.about?.paragraph1 || ''}
              onChange={(e) => updateSection('about', 'paragraph1', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Segundo Párrafo</label>
            <textarea
              rows={4}
              value={draft.about?.paragraph2 || ''}
              onChange={(e) => updateSection('about', 'paragraph2', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-9">
            <label className="block text-sm text-gray-700 mb-1">Imagen Institucional</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.about?.image || ''}
                onChange={(e) => updateSection('about', 'image', e.target.value)}
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
              />
              <label className="bg-emerald-800 text-amber-300 px-4 py-2 rounded-lg hover:bg-emerald-900 cursor-pointer inline-flex items-center gap-2 text-sm whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>{uploadingField === 'about.image' ? 'Subiendo...' : 'Subir Foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadSectionImage(e, 'about', 'image', 1100)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div className="md:col-span-3">
            <ImageWithFallback
              src={draft.about?.image}
              alt={draft.about?.title}
              className="w-full h-24 object-cover rounded-lg border-2 border-amber-200"
            />
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-emerald-900 mb-2">Pilares / Valores (4 tarjetas)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(draft.about?.values || []).map((val, idx) => (
              <div key={val.id || idx} className="p-3 rounded-lg border border-amber-200 bg-amber-50/40 space-y-2">
                <input
                  type="text"
                  value={val.title}
                  onChange={(e) => handleUpdateAboutValue(idx, 'title', e.target.value)}
                  placeholder="Título del valor"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded bg-white text-sm font-medium"
                />
                <input
                  type="text"
                  value={val.description}
                  onChange={(e) => handleUpdateAboutValue(idx, 'description', e.target.value)}
                  placeholder="Descripción breve"
                  className="w-full px-3 py-1.5 border border-gray-300 rounded bg-white text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. COBERTURA NACIONAL */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-4">
        <h2 className="text-2xl font-serif text-emerald-900 border-b border-amber-200 pb-3 flex items-center">
          Sección &ldquo;Cobertura Nacional&rdquo; y Provincias
          <InfoTooltip
            title="Logística y SEO Geográfico"
            text="Las provincias listadas aquí también se inyectan automáticamente como áreas atendidas (areaServed) en los datos estructurados de Google para mejorar búsquedas regionales."
          />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Título de Cobertura</label>
            <input
              type="text"
              value={draft.coverage?.title || ''}
              onChange={(e) => updateSection('coverage', 'title', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Subtítulo</label>
            <input
              type="text"
              value={draft.coverage?.subtitle || ''}
              onChange={(e) => updateSection('coverage', 'subtitle', e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(draft.coverage?.features || []).map((feat, idx) => (
            <div key={feat.id || idx} className="p-3 rounded-lg border border-amber-200 bg-amber-50/40 space-y-2">
              <input
                type="text"
                value={feat.title}
                onChange={(e) => handleUpdateCoverageFeature(idx, 'title', e.target.value)}
                className="w-full px-3 py-1.5 border border-gray-300 rounded bg-white text-sm font-medium"
              />
              <textarea
                rows={2}
                value={feat.description}
                onChange={(e) => handleUpdateCoverageFeature(idx, 'description', e.target.value)}
                className="w-full px-3 py-1.5 border border-gray-300 rounded bg-white text-xs resize-none"
              />
            </div>
          ))}
        </div>

        <div className="pt-2">
          <label className="block text-sm text-gray-700 mb-2">
            Provincias y Porcentaje de Cobertura ({regions.length})
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mb-3">
            {regions.map((reg) => (
              <div
                key={reg.id}
                className="flex items-center justify-between bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg text-sm"
              >
                <div className="truncate pr-2">
                  <span className="font-medium text-emerald-950">{reg.name}</span>
                  <span className="text-xs text-emerald-700 ml-1.5">({reg.coverage})</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveRegion(reg.id)}
                  className="text-red-600 hover:text-red-800 flex-shrink-0"
                  aria-label={`Quitar ${reg.name}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 max-w-xl">
            <input
              type="text"
              value={newRegion.name}
              onChange={(e) => setNewRegion({ ...newRegion, name: e.target.value })}
              placeholder="Provincia (ej. Corrientes)"
              className="flex-1 min-w-44 px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
            <input
              type="text"
              value={newRegion.coverage}
              onChange={(e) => setNewRegion({ ...newRegion, coverage: e.target.value })}
              placeholder="Ej: 90%"
              className="w-28 px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-emerald-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddRegion}
              className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 transition-colors text-sm"
            >
              Agregar Provincia
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
