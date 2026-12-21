"use client";
import { useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Upload,
  Star,
  Eye,
  EyeOff,
} from 'lucide-react';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { uploadOptimizedImage, IMAGE_PRESETS } from '@/lib/imageUtils';

const EMPTY_PRODUCT = {
  name: '',
  category: '',
  unit: '',
  saleTypes: [],
  specs: '',
  description: '',
  price: 0,
  stock: 0,
  active: true,
  featured: false,
  image: '',
};

export function AdminCatalogTab({ draft, setDraft }) {
  const [editingId, setEditingId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  const [newSaleType, setNewSaleType] = useState('');
  const [newPaymentMethod, setNewPaymentMethod] = useState('');
  const [newDeliveryMethod, setNewDeliveryMethod] = useState('');

  const products = draft.shop?.products || [];
  const saleTypes = draft.shop?.saleTypes || [];
  const paymentMethods = draft.shop?.paymentMethods || [];
  const deliveryMethods = draft.shop?.deliveryMethods || [];

  const updateShopField = (field, value) => {
    setDraft((prev) => ({
      ...prev,
      shop: {
        ...prev.shop,
        [field]: value,
      },
    }));
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setProductForm({ ...EMPTY_PRODUCT, saleTypes: [...saleTypes] });
    setUploadNotice('');
    setIsCreating(true);
  };

  const handleOpenEdit = (prod) => {
    setIsCreating(false);
    setEditingId(prod.id);
    setUploadNotice('');
    setProductForm({
      name: prod.name || '',
      category: prod.category || '',
      unit: prod.unit || '',
      saleTypes: Array.isArray(prod.saleTypes) ? prod.saleTypes : [...saleTypes],
      specs: prod.specs || '',
      description: prod.description || '',
      price: Number(prod.price) || 0,
      stock: Number(prod.stock) || 0,
      active: prod.active !== false,
      featured: Boolean(prod.featured),
      image: prod.image || '',
    });
  };

  const handleCancelForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setProductForm(EMPTY_PRODUCT);
    setUploadNotice('');
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setUploadNotice('');
    try {
      const url = await uploadOptimizedImage(file, 'products', 'card');
      setProductForm((prev) => ({ ...prev, image: url }));
      setUploadNotice(`Imagen convertida automáticamente a ${IMAGE_PRESETS.card.label} WebP.`);
    } catch (err) {
      alert(err?.message || 'No se pudo procesar la imagen seleccionada.');
    } finally {
      setUploadingImage(false);
    }
  };

  const toggleProductSaleType = (type) => {
    setProductForm((prev) => {
      const current = Array.isArray(prev.saleTypes) ? prev.saleTypes : [];
      const exists = current.includes(type);
      return {
        ...prev,
        saleTypes: exists ? current.filter((t) => t !== type) : [...current, type],
      };
    });
  };

  const handleApplyProductForm = (e) => {
    e.preventDefault();
    const normalized = {
      ...productForm,
      price: Math.max(0, Number(productForm.price) || 0),
      stock: Math.max(0, parseInt(productForm.stock, 10) || 0),
    };

    if (editingId !== null) {
      updateShopField(
        'products',
        products.map((p) => (p.id === editingId ? { ...p, ...normalized } : p))
      );
    } else {
      const newProd = {
        ...normalized,
        id: `prod-${Date.now()}`,
      };
      updateShopField('products', [...products, newProd]);
    }
    handleCancelForm();
  };

  const handleQuickFieldChange = (id, field, value) => {
    updateShopField(
      'products',
      products.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  const handleDeleteProduct = (id) => {
    if (!confirm('¿Eliminar este producto del catálogo?')) return;
    updateShopField(
      'products',
      products.filter((p) => p.id !== id)
    );
  };

  const handleAddListOption = (field, list, value, resetFn) => {
    const trimmed = value.trim();
    if (!trimmed || list.includes(trimmed)) return;
    updateShopField(field, [...list, trimmed]);
    resetFn('');
  };

  const handleRemoveListOption = (field, list, item) => {
    if (list.length <= 1) return;
    updateShopField(
      field,
      list.filter((m) => m !== item)
    );
  };

  return (
    <div className="space-y-8">
      {/* Encabezado, Tipos de Venta, Pago y Entrega */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200 space-y-5">
        <div className="flex items-center justify-between border-b border-amber-200 pb-3">
          <h2 className="text-2xl font-serif text-emerald-900 flex items-center">
            Condiciones Comerciales y Tipos de Venta
            <InfoTooltip
              title="Parámetros de la tienda"
              text="Define los textos superiores de la tienda y las listas desplegables de tipos de venta, medios de pago y opciones de entrega disponibles para el comprador."
            />
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
              Título de la Página de Ventas
              <InfoTooltip
                title="Encabezado principal"
                text="Título principal visible en la parte superior del catálogo público."
              />
            </label>
            <input
              type="text"
              value={draft.shop?.title || ''}
              onChange={(e) => updateShopField('title', e.target.value)}
              placeholder="Título principal del catálogo"
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
              Subtítulo de la Tienda
              <InfoTooltip
                title="Descripción superior"
                text="Subtítulo informativo ubicado debajo del encabezado principal del catálogo."
              />
            </label>
            <input
              type="text"
              value={draft.shop?.subtitle || ''}
              onChange={(e) => updateShopField('subtitle', e.target.value)}
              placeholder="Subtítulo descriptivo de la tienda"
              className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1.5 flex items-center">
            Nota Aclaratoria en Confirmación de Pedido
            <InfoTooltip
              title="Aviso previo a confirmar"
              text="Texto informativo visible en el formulario de cierre de pedido antes del botón de confirmación."
            />
          </label>
          <textarea
            rows={2}
            value={draft.shop?.checkoutNote || ''}
            onChange={(e) => updateShopField('checkoutNote', e.target.value)}
            placeholder="Nota informativa sobre reserva y coordinación del pedido"
            className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none resize-none"
          />
        </div>

        {/* Tipos de Venta */}
        <div className="pt-2 border-t border-amber-100">
          <label className="block text-sm font-medium text-emerald-950 mb-2 flex items-center">
            Tipos de Venta Habilitados
            <InfoTooltip
              title="Modalidades comerciales"
              text="Opciones que permiten clasificar productos en el catálogo y que el cliente elige al registrar su compra."
            />
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {saleTypes.map((st) => (
              <span
                key={st}
                className="inline-flex items-center gap-2 bg-amber-50 border border-amber-300 text-emerald-950 px-3 py-1.5 rounded-full text-sm"
              >
                {st}
                {saleTypes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveListOption('saleTypes', saleTypes, st)}
                    className="text-red-600 hover:text-red-800"
                    aria-label={`Quitar ${st}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-lg">
            <input
              type="text"
              value={newSaleType}
              onChange={(e) => setNewSaleType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddListOption('saleTypes', saleTypes, newSaleType, setNewSaleType);
                }
              }}
              placeholder="Denominación del tipo de venta"
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
            />
            <button
              type="button"
              onClick={() =>
                handleAddListOption('saleTypes', saleTypes, newSaleType, setNewSaleType)
              }
              className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 transition-colors text-sm"
            >
              Agregar
            </button>
          </div>
        </div>

        {/* Medios de Pago */}
        <div className="pt-2 border-t border-amber-100">
          <label className="block text-sm font-medium text-emerald-950 mb-2 flex items-center">
            Medios de Pago Admitidos
            <InfoTooltip
              title="Formas de pago"
              text="Listado de opciones de pago que se muestran en el desplegable al confirmar un pedido."
            />
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {paymentMethods.map((pm) => (
              <span
                key={pm}
                className="inline-flex items-center gap-2 bg-amber-50 border border-amber-300 text-emerald-950 px-3 py-1.5 rounded-full text-sm"
              >
                {pm}
                {paymentMethods.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveListOption('paymentMethods', paymentMethods, pm)
                    }
                    className="text-red-600 hover:text-red-800"
                    aria-label={`Quitar ${pm}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-lg">
            <input
              type="text"
              value={newPaymentMethod}
              onChange={(e) => setNewPaymentMethod(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddListOption(
                    'paymentMethods',
                    paymentMethods,
                    newPaymentMethod,
                    setNewPaymentMethod
                  );
                }
              }}
              placeholder="Denominación del medio de pago"
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
            />
            <button
              type="button"
              onClick={() =>
                handleAddListOption(
                  'paymentMethods',
                  paymentMethods,
                  newPaymentMethod,
                  setNewPaymentMethod
                )
              }
              className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 transition-colors text-sm"
            >
              Agregar
            </button>
          </div>
        </div>

        {/* Modalidades de Entrega */}
        <div className="pt-2 border-t border-amber-100">
          <label className="block text-sm font-medium text-emerald-950 mb-2 flex items-center">
            Modalidades de Entrega Habilitadas
            <InfoTooltip
              title="Opciones de despacho"
              text="Listado de formas de envío o retiro disponibles para seleccionar en el cierre de compra."
            />
          </label>
          <div className="flex flex-wrap gap-2 mb-3">
            {deliveryMethods.map((method) => (
              <span
                key={method}
                className="inline-flex items-center gap-2 bg-amber-50 border border-amber-300 text-emerald-950 px-3 py-1.5 rounded-full text-sm"
              >
                {method}
                {deliveryMethods.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleRemoveListOption('deliveryMethods', deliveryMethods, method)
                    }
                    className="text-red-600 hover:text-red-800"
                    aria-label={`Quitar ${method}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-lg">
            <input
              type="text"
              value={newDeliveryMethod}
              onChange={(e) => setNewDeliveryMethod(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddListOption(
                    'deliveryMethods',
                    deliveryMethods,
                    newDeliveryMethod,
                    setNewDeliveryMethod
                  );
                }
              }}
              placeholder="Denominación de la modalidad de entrega"
              className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none text-sm"
            />
            <button
              type="button"
              onClick={() =>
                handleAddListOption(
                  'deliveryMethods',
                  deliveryMethods,
                  newDeliveryMethod,
                  setNewDeliveryMethod
                )
              }
              className="bg-emerald-700 text-white px-4 py-2 rounded-lg hover:bg-emerald-800 transition-colors text-sm"
            >
              Agregar
            </button>
          </div>
        </div>
      </div>

      {/* Gestión de Productos y Stock */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-amber-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-serif text-emerald-900 flex items-center">
              Inventario y Catálogo de Productos ({products.length})
              <InfoTooltip
                title="Gestión consolidada"
                text="Permite editar precios, existencias y visibilidad en lote y publicar todo junto en una única operación sobre Firebase."
              />
            </h2>
            <p className="text-sm text-gray-600">
              Las imágenes subidas se ajustan automáticamente a {IMAGE_PRESETS.card.label}.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-emerald-700 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-2 self-start"
          >
            <Plus className="w-5 h-5 text-amber-300" />
            Nuevo Producto
          </button>
        </div>

        {(isCreating || editingId !== null) && (
          <form
            onSubmit={handleApplyProductForm}
            className="bg-amber-50/70 rounded-lg p-6 mb-8 border-2 border-emerald-300 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
              <h3 className="text-xl font-serif text-emerald-900">
                {editingId !== null ? 'Editar Producto' : 'Agregar Nuevo Producto'}
              </h3>
              <button
                type="button"
                onClick={handleCancelForm}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Nombre del Producto *
                  <InfoTooltip
                    title="Denominación comercial"
                    text="Nombre con el que se identifica el artículo en la tienda y en los motores de búsqueda."
                  />
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  placeholder="Nombre del producto"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Categoría *
                  <InfoTooltip
                    title="Agrupación de filtro"
                    text="Categoría utilizada para generar los botones de filtrado rápido en el catálogo."
                  />
                </label>
                <input
                  type="text"
                  required
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  placeholder="Categoría del producto"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Presentación / Unidad *
                  <InfoTooltip
                    title="Formato de venta"
                    text="Unidad física o presentación comercial a la que corresponde el precio unitario."
                  />
                </label>
                <input
                  type="text"
                  required
                  value={productForm.unit}
                  onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
                  placeholder="Unidad o presentación comercial"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Precio Unitario (ARS) *
                  <InfoTooltip
                    title="Valor monetario"
                    text="Importe numérico en pesos argentinos por cada unidad o presentación."
                  />
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Stock Disponible *
                  <InfoTooltip
                    title="Unidades en existencia"
                    text="Cantidad actual disponible para la venta; se descuenta automáticamente con cada pedido."
                  />
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            {saleTypes.length > 0 && (
              <div>
                <label className="block text-sm text-gray-700 mb-1.5">
                  Tipos de Venta Aplicables a este Producto
                </label>
                <div className="flex flex-wrap gap-3">
                  {saleTypes.map((st) => {
                    const checked = (productForm.saleTypes || []).includes(st);
                    return (
                      <label
                        key={st}
                        className="inline-flex items-center gap-2 bg-white border border-amber-200 px-3 py-1.5 rounded-lg text-sm cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProductSaleType(st)}
                          className="w-4 h-4 accent-emerald-700"
                        />
                        <span>{st}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm text-gray-700 mb-1 flex items-center">
                Especificación Técnica Breve (opcional)
                <InfoTooltip
                  title="Resumen técnico"
                  text="Línea destacada dentro de la tarjeta del producto para resaltar datos técnicos."
                />
              </label>
              <input
                type="text"
                value={productForm.specs}
                onChange={(e) => setProductForm({ ...productForm, specs: e.target.value })}
                placeholder="Datos técnicos breves del producto"
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Descripción Comercial *</label>
              <textarea
                rows={3}
                required
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                placeholder="Descripción detallada del artículo"
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-7">
                <label className="block text-sm text-gray-700 mb-1 flex items-center">
                  Imagen del Producto ({IMAGE_PRESETS.card.label})
                  <InfoTooltip
                    title="Ajuste automático de dimensiones"
                    text="Valida el archivo y lo redimensiona automáticamente a proporción 4:3 (800 × 600 px) en formato WebP."
                  />
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    placeholder="Enlace directo de imagen o usar botón de subida"
                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg bg-white focus:border-emerald-600 focus:outline-none text-sm"
                  />
                  <label className="bg-emerald-800 text-amber-300 px-4 py-2 rounded-lg hover:bg-emerald-900 transition-colors cursor-pointer inline-flex items-center gap-2 text-sm whitespace-nowrap">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingImage ? 'Ajustando...' : 'Subir Foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {uploadNotice && (
                  <p className="text-xs text-emerald-800 mt-1">{uploadNotice}</p>
                )}
              </div>

              <div className="md:col-span-5 flex flex-wrap items-center gap-6 pt-4">
                <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-gray-800">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) =>
                      setProductForm({ ...productForm, featured: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span>Destacar primero</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-gray-800">
                  <input
                    type="checkbox"
                    checked={productForm.active}
                    onChange={(e) =>
                      setProductForm({ ...productForm, active: e.target.checked })
                    }
                    className="w-4 h-4 accent-emerald-700"
                  />
                  <span>Visible al público</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-emerald-700 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                {editingId !== null ? 'Aplicar al Producto' : 'Incorporar a la Lista'}
              </button>
              <button
                type="button"
                onClick={handleCancelForm}
                className="px-5 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto rounded-lg border-2 border-amber-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-emerald-800 text-white text-sm">
              <tr>
                <th className="px-4 py-3.5">Producto</th>
                <th className="px-4 py-3.5">Categoría / Unidad</th>
                <th className="px-4 py-3.5 text-right">Precio (ARS)</th>
                <th className="px-4 py-3.5 text-center">Stock</th>
                <th className="px-4 py-3.5 text-center">Estado</th>
                <th className="px-4 py-3.5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100 text-sm">
              {products.map((prod) => (
                <tr key={prod.id} className="bg-white hover:bg-amber-50/60 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ImageWithFallback
                        src={prod.image}
                        alt={prod.name}
                        className="w-12 h-12 rounded object-cover border border-amber-200 flex-shrink-0"
                      />
                      <div>
                        <p className="font-medium text-emerald-950">{prod.name}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{prod.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-block bg-amber-100 text-emerald-900 text-xs px-2.5 py-0.5 rounded-full font-medium">
                      {prod.category || 'General'}
                    </span>
                    <p className="text-xs text-gray-600 mt-1">{prod.unit}</p>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      min={0}
                      value={prod.price}
                      onChange={(e) =>
                        handleQuickFieldChange(
                          prod.id,
                          'price',
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                      aria-label={`Precio de ${prod.name}`}
                      className="w-28 text-right px-2.5 py-1.5 border border-gray-300 rounded focus:border-emerald-600 focus:outline-none"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <input
                      type="number"
                      min={0}
                      value={prod.stock}
                      onChange={(e) =>
                        handleQuickFieldChange(
                          prod.id,
                          'stock',
                          Math.max(0, parseInt(e.target.value, 10) || 0)
                        )
                      }
                      aria-label={`Stock de ${prod.name}`}
                      className={`w-20 text-center px-2 py-1.5 border rounded focus:outline-none font-semibold ${
                        Number(prod.stock) === 0
                          ? 'border-red-300 bg-red-50 text-red-700'
                          : 'border-gray-300 text-emerald-900 focus:border-emerald-600'
                      }`}
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickFieldChange(prod.id, 'featured', !prod.featured)
                        }
                        title={prod.featured ? 'Quitar destacado' : 'Marcar destacado'}
                        className={`p-1.5 rounded ${
                          prod.featured
                            ? 'bg-amber-100 text-amber-600'
                            : 'text-gray-400 hover:text-gray-600'
                        }`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleQuickFieldChange(prod.id, 'active', prod.active === false)
                        }
                        title={prod.active !== false ? 'Ocultar en tienda' : 'Mostrar en tienda'}
                        className={`p-1.5 rounded ${
                          prod.active !== false
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {prod.active !== false ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(prod)}
                        className="p-2 text-emerald-800 hover:bg-emerald-50 rounded"
                        title="Editar todos los campos"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                        title="Eliminar producto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No hay productos cargados. Usá el botón &ldquo;Nuevo Producto&rdquo; para comenzar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
