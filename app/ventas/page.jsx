"use client";
import { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingCart,
  Plus,
  Minus,
  Search,
  Check,
  Package,
  Truck,
  ShieldCheck,
  X,
  ArrowRight,
} from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { useCart } from '@/context/CartContext';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { InfoTooltip } from '@/components/common/InfoTooltip';
import { CheckoutForm } from '@/components/CheckoutForm';
import { Footer } from '@/components/Footer';

function VentasContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('categoria') || 'Todas';

  const { siteData } = useSite();
  const {
    cart,
    hydrated,
    addToCart,
    getItemQuantity,
    getTotalItems,
    getTotalPrice,
  } = useCart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSaleType, setSelectedSaleType] = useState('Todos');
  const [sortBy, setSortBy] = useState('featured');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [quantities, setQuantities] = useState({});
  const [addedToCart, setAddedToCart] = useState(null);
  const [quickCheckoutOpen, setQuickCheckoutOpen] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('categoria');
    if (paramCat) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const activeProducts = useMemo(() => {
    return (siteData.shop?.products || []).filter((p) => p.active !== false);
  }, [siteData.shop?.products]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(activeProducts.map((p) => p.category?.trim()).filter(Boolean))
    );
    return ['Todas', ...unique];
  }, [activeProducts]);

  const saleTypes = useMemo(() => {
    const configured = siteData.shop?.saleTypes || [];
    return ['Todos', ...configured];
  }, [siteData.shop?.saleTypes]);

  const filteredProducts = useMemo(() => {
    return activeProducts
      .filter((product) => {
        if (
          selectedCategory !== 'Todas' &&
          (product.category || '').toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
        if (selectedSaleType !== 'Todos') {
          const prodSaleTypes = Array.isArray(product.saleTypes) ? product.saleTypes : [];
          if (
            prodSaleTypes.length > 0 &&
            !prodSaleTypes.some((t) => t.toLowerCase() === selectedSaleType.toLowerCase())
          ) {
            return false;
          }
        }
        if (onlyInStock && Number(product.stock) <= 0) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = (product.name || '').toLowerCase().includes(q);
          const matchDesc = (product.description || '').toLowerCase().includes(q);
          const matchCat = (product.category || '').toLowerCase().includes(q);
          const matchSpecs = (product.specs || '').toLowerCase().includes(q);
          if (!matchName && !matchDesc && !matchCat && !matchSpecs) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
        if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
        if (sortBy === 'stock-desc') return Number(b.stock) - Number(a.stock);
        if (Boolean(b.featured) !== Boolean(a.featured)) {
          return b.featured ? 1 : -1;
        }
        return (Number(b.stock) > 0 ? 1 : 0) - (Number(a.stock) > 0 ? 1 : 0);
      });
  }, [activeProducts, selectedCategory, selectedSaleType, onlyInStock, searchQuery, sortBy]);

  const getSelectedQty = (productId, maxAvailable) => {
    if (maxAvailable <= 0) return 0;
    const current = quantities[productId];
    if (current === undefined) return 1;
    return Math.max(1, Math.min(Number(current) || 1, maxAvailable));
  };

  const handleQtyChange = (productId, rawValue, maxAvailable) => {
    const parsed = parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) {
      setQuantities((prev) => ({ ...prev, [productId]: 1 }));
      return;
    }
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(1, Math.min(parsed, Math.max(1, maxAvailable))),
    }));
  };

  const handleAddToCart = (product, maxAvailable) => {
    if (maxAvailable <= 0) return;
    const qty = getSelectedQty(product.id, maxAvailable);
    addToCart(product, qty);
    setQuantities((prev) => ({ ...prev, [product.id]: 1 }));
    setAddedToCart(product.id);
    setTimeout(() => {
      setAddedToCart((curr) => (curr === product.id ? null : curr));
    }, 1800);
  };

  const totalCartItems = hydrated ? getTotalItems() : 0;
  const totalCartPrice = hydrated ? getTotalPrice() : 0;

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white pb-28">
        <section className="bg-emerald-900 text-white py-14 border-b-4 border-amber-400">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-5xl mb-4 text-white font-serif">
                {siteData.shop?.title || 'Ventas Online'}
              </h1>
              <p className="text-xl text-amber-100 mb-8">{siteData.shop?.subtitle}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="bg-emerald-800/90 border border-amber-400/60 rounded-lg px-4 py-3 flex items-center justify-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-300 flex-shrink-0" />
                  <span>Modalidades de Venta</span>
                  <InfoTooltip
                    title="Tipos de operación"
                    text="Permite filtrar los productos según las modalidades comerciales habilitadas desde administración."
                  />
                </div>
                <div className="bg-emerald-800/90 border border-amber-400/60 rounded-lg px-4 py-3 flex items-center justify-center gap-2">
                  <Package className="w-5 h-5 text-amber-300 flex-shrink-0" />
                  <span>Stock Actualizado</span>
                  <InfoTooltip
                    title="Control de disponibilidad"
                    text="Refleja el inventario actual y reserva automáticamente las unidades al confirmar el pedido."
                  />
                </div>
                <div className="bg-emerald-800/90 border border-amber-400/60 rounded-lg px-4 py-3 flex items-center justify-center gap-2">
                  <Truck className="w-5 h-5 text-amber-300 flex-shrink-0" />
                  <span>Confirmación por WhatsApp</span>
                  <InfoTooltip
                    align="right"
                    title="Cierre directo"
                    text="Genera la orden registrada en el sistema y envía el detalle al WhatsApp comercial en un solo paso."
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="bg-white rounded-lg shadow-lg border-2 border-amber-200 p-5 mb-10 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-5 relative">
                <Search className="w-5 h-5 text-emerald-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre, categoría o especificación..."
                  aria-label="Buscar productos"
                  className="w-full pl-11 pr-4 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="lg:col-span-3 flex items-center gap-2">
                <label htmlFor="saleTypeFilter" className="text-sm text-gray-700 whitespace-nowrap">
                  Venta:
                </label>
                <select
                  id="saleTypeFilter"
                  value={selectedSaleType}
                  onChange={(e) => setSelectedSaleType(e.target.value)}
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white text-sm"
                >
                  {saleTypes.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2 flex items-center gap-2">
                <select
                  id="sortBy"
                  aria-label="Ordenar catálogo"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white text-sm"
                >
                  <option value="featured">Destacados</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                  <option value="stock-desc">Mayor stock</option>
                </select>
              </div>

              <div className="lg:col-span-2 flex items-center justify-start lg:justify-end">
                <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 rounded"
                  />
                  <span>Con stock</span>
                </label>
              </div>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-100">
                <span className="text-sm text-gray-600 mr-1">Categoría:</span>
                {categories.map((cat) => {
                  const active = selectedCategory.toLowerCase() === cat.toLowerCase();
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-1.5 rounded-full text-sm transition-colors border ${
                        active
                          ? 'bg-emerald-800 text-amber-300 border-emerald-800 font-medium'
                          : 'bg-amber-50 text-emerald-900 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg border-2 border-amber-200 p-12 text-center">
              <h2 className="text-2xl font-serif text-emerald-900 mb-2">
                Sin resultados para los filtros seleccionados
              </h2>
              <p className="text-gray-600 mb-6">
                Restablecé los filtros para visualizar todos los productos activos del catálogo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Todas');
                  setSelectedSaleType('Todos');
                  setOnlyInStock(false);
                }}
                className="bg-emerald-700 text-white px-6 py-3 rounded-lg hover:bg-emerald-800 transition-colors"
              >
                Ver todo el catálogo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map((product) => {
                const inCartQty = hydrated ? getItemQuantity(product.id) : 0;
                const remainingStock = Math.max(0, Number(product.stock) - inCartQty);
                const selectedQty = getSelectedQty(product.id, remainingStock);
                const isAdded = addedToCart === product.id;
                const outOfStock = Number(product.stock) <= 0;
                const productSaleTypes = Array.isArray(product.saleTypes) ? product.saleTypes : [];

                return (
                  <article
                    key={product.id}
                    className="bg-white rounded-lg shadow-lg overflow-hidden border-2 border-amber-200 hover:shadow-xl transition-shadow flex flex-col"
                  >
                    <div className="relative h-64 overflow-hidden bg-amber-50">
                      <ImageWithFallback
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                      {product.category && (
                        <span className="absolute top-4 left-4 bg-emerald-800 text-amber-300 text-xs font-medium px-3 py-1.5 rounded-full shadow">
                          {product.category}
                        </span>
                      )}
                      <span
                        className={`absolute top-4 right-4 text-xs font-semibold px-3 py-1.5 rounded-full shadow ${
                          outOfStock
                            ? 'bg-red-700 text-white'
                            : Number(product.stock) <= 15
                            ? 'bg-amber-400 text-emerald-950'
                            : 'bg-white/95 text-emerald-900 border border-emerald-200'
                        }`}
                      >
                        {outOfStock ? 'Sin Stock' : `Disponible: ${product.stock}`}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <h2 className="text-2xl text-emerald-900 font-serif leading-snug mb-2">
                        {product.name}
                      </h2>

                      {product.unit && (
                        <p className="text-sm font-medium text-emerald-700 mb-2">
                          Presentación: {product.unit}
                        </p>
                      )}

                      {productSaleTypes.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {productSaleTypes.map((st) => (
                            <span
                              key={st}
                              className="text-[11px] bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded"
                            >
                              {st}
                            </span>
                          ))}
                        </div>
                      )}

                      {product.specs && (
                        <p className="text-xs text-emerald-900 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5 mb-3">
                          {product.specs}
                        </p>
                      )}

                      <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-4">
                        {product.description}
                      </p>

                      <div className="pt-4 border-t border-amber-100">
                        <div className="flex items-baseline justify-between mb-4">
                          <div>
                            <span className="text-3xl text-emerald-800 font-serif">
                              ${Number(product.price).toLocaleString('es-AR')}
                            </span>
                            <span className="text-xs text-gray-500 ml-1">
                              / {product.unit || 'unidad'}
                            </span>
                          </div>
                          {inCartQty > 0 && (
                            <span className="text-xs bg-emerald-100 text-emerald-900 font-medium px-2.5 py-1 rounded-full">
                              En carrito: {inCartQty}
                            </span>
                          )}
                        </div>

                        {!outOfStock && remainingStock > 0 ? (
                          <div className="flex items-center gap-3">
                            <div
                              className="flex items-center border-2 border-gray-300 rounded-lg overflow-hidden bg-white"
                              aria-label="Selector de cantidad"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  handleQtyChange(product.id, selectedQty - 1, remainingStock)
                                }
                                className="px-3 py-2.5 hover:bg-amber-50 text-emerald-900 transition-colors"
                                aria-label="Disminuir cantidad"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                max={remainingStock}
                                value={selectedQty}
                                onChange={(e) =>
                                  handleQtyChange(product.id, e.target.value, remainingStock)
                                }
                                aria-label="Cantidad de unidades"
                                className="w-14 text-center font-semibold text-emerald-900 focus:outline-none py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  handleQtyChange(product.id, selectedQty + 1, remainingStock)
                                }
                                className="px-3 py-2.5 hover:bg-amber-50 text-emerald-900 transition-colors"
                                aria-label="Aumentar cantidad"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleAddToCart(product, remainingStock)}
                              className={`flex-1 py-3 px-4 rounded-lg text-white font-medium flex items-center justify-center gap-2 transition-colors ${
                                isAdded
                                  ? 'bg-emerald-900'
                                  : 'bg-emerald-700 hover:bg-emerald-800'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="w-5 h-5 text-amber-300" />
                                  <span>¡Agregado!</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingCart className="w-5 h-5 text-amber-300" />
                                  <span>Agregar</span>
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="w-full py-3 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed font-medium"
                          >
                            {outOfStock
                              ? 'Sin Stock Disponible'
                              : 'Máximo stock en tu carrito'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {totalCartItems > 0 && (
          <div className="fixed bottom-0 inset-x-0 z-30 bg-emerald-900 text-white border-t-4 border-amber-400 shadow-2xl">
            <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-800 p-2.5 rounded-full border border-amber-400">
                  <ShoppingCart className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <p className="text-sm text-amber-200">
                    {totalCartItems}{' '}
                    {totalCartItems === 1 ? 'unidad seleccionada' : 'unidades seleccionadas'}
                  </p>
                  <p className="text-xl font-serif text-white">
                    Total: ${totalCartPrice.toLocaleString('es-AR')} ARS
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Link
                  href="/carrito"
                  className="flex-1 sm:flex-initial text-center px-5 py-2.5 rounded-lg border border-amber-300 text-amber-100 hover:bg-emerald-800 transition-colors text-sm"
                >
                  Revisar Carrito
                </Link>
                <button
                  type="button"
                  onClick={() => setQuickCheckoutOpen(true)}
                  className="flex-1 sm:flex-initial bg-amber-400 text-emerald-950 font-semibold px-6 py-2.5 rounded-lg hover:bg-amber-300 transition-colors flex items-center justify-center gap-2 text-sm shadow"
                >
                  <span>Compra Rápida</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {quickCheckoutOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
            <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl border-l-4 border-amber-400 p-6 flex flex-col">
              <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-amber-200">
                <div>
                  <h2 className="text-2xl font-serif text-emerald-900">Finalizar Pedido Rápido</h2>
                  <p className="text-sm text-gray-600">
                    {totalCartItems} {totalCartItems === 1 ? 'unidad' : 'unidades'} • $
                    {totalCartPrice.toLocaleString('es-AR')} ARS
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickCheckoutOpen(false)}
                  className="p-2 rounded-lg text-gray-600 hover:bg-amber-50 hover:text-emerald-900"
                  aria-label="Cerrar panel de compra rápida"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {cart.length > 0 && (
                <div className="mb-5 bg-amber-50 border border-amber-200 rounded-lg p-3.5 max-h-40 overflow-y-auto space-y-2">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-sm text-emerald-950"
                    >
                      <span className="truncate pr-2">
                        <strong>{item.quantity}x</strong> {item.name}
                      </span>
                      <span className="font-medium whitespace-nowrap">
                        ${(item.price * item.quantity).toLocaleString('es-AR')}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex-1">
                <CheckoutForm compact />
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center">
          <p className="text-xl font-serif text-emerald-900">Cargando catálogo...</p>
        </div>
      }
    >
      <VentasContent />
    </Suspense>
  );
}
