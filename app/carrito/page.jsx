"use client";
import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  CheckCircle,
  MessageCircle,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { ImageWithFallback } from '@/components/common/ImageWithFallback';
import { CheckoutForm } from '@/components/CheckoutForm';
import { Footer } from '@/components/Footer';

export default function CartPage() {
  const { cart, hydrated, updateQuantity, removeFromCart, clearCart } = useCart();
  const [completedReceipt, setCompletedReceipt] = useState(null);

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex items-center justify-center">
        <p className="text-xl font-serif text-emerald-900">Cargando tu carrito...</p>
      </div>
    );
  }

  if (completedReceipt) {
    return (
      <>
        <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-16 px-6">
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-xl border-2 border-amber-200 p-10 text-center space-y-6">
            <div className="flex justify-center">
              <div className="bg-emerald-800 p-5 rounded-full">
                <CheckCircle className="w-12 h-12 text-amber-300" />
              </div>
            </div>
            <h1 className="text-4xl font-serif text-emerald-900">
              ¡Pedido #{completedReceipt.order.orderNumber} Confirmado!
            </h1>
            <p className="text-lg text-gray-700 leading-relaxed">
              Registramos tu pedido y descontamos el stock reservado. Si no se abrió la ventana de
              WhatsApp automáticamente, usá el botón debajo para enviar el resumen a nuestro equipo
              de ventas.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 text-left space-y-2 text-sm text-gray-800">
              <p>
                <strong>Cliente:</strong> {completedReceipt.order.customer.name}
              </p>
              {completedReceipt.order.customer.saleType && (
                <p>
                  <strong>Tipo de venta:</strong> {completedReceipt.order.customer.saleType}
                </p>
              )}
              {completedReceipt.order.customer.paymentMethod && (
                <p>
                  <strong>Medio de pago:</strong> {completedReceipt.order.customer.paymentMethod}
                </p>
              )}
              <p>
                <strong>Destino:</strong> {completedReceipt.order.customer.locality},{' '}
                {completedReceipt.order.customer.province}
              </p>
              <p>
                <strong>Entrega:</strong> {completedReceipt.order.customer.deliveryMethod}
              </p>
              <p className="text-base text-emerald-900 pt-2 border-t border-amber-200">
                <strong>Total del Pedido:</strong> $
                {completedReceipt.order.total.toLocaleString('es-AR')} ARS
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <a
                href={completedReceipt.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-emerald-700 text-white px-8 py-4 rounded-lg hover:bg-emerald-800 transition-colors flex items-center justify-center gap-2 text-lg"
              >
                <MessageCircle className="w-5 h-5 text-amber-300" />
                Enviar Pedido por WhatsApp
              </a>
              <Link
                href="/ventas"
                className="px-6 py-4 rounded-lg border-2 border-emerald-700 text-emerald-800 hover:bg-amber-50 transition-colors"
              >
                Volver al Catálogo
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (cart.length === 0) {
    return (
      <>
        <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-20 px-6">
          <div className="max-w-xl mx-auto bg-white rounded-lg shadow-xl border-2 border-amber-200 p-12 text-center space-y-6">
            <div className="flex justify-center">
              <div className="bg-emerald-800 p-5 rounded-full">
                <ShoppingBag className="w-12 h-12 text-amber-300" />
              </div>
            </div>
            <h1 className="text-4xl font-serif text-emerald-900">Tu Carrito está Vacío</h1>
            <p className="text-lg text-gray-600">
              Explorá nuestras semillas certificadas de trigo, maíz, girasol y soja con stock
              actualizado.
            </p>
            <Link
              href="/ventas"
              className="inline-flex items-center gap-2 bg-emerald-700 text-white px-8 py-4 rounded-lg hover:bg-emerald-800 transition-colors text-lg"
            >
              Ir a Ventas Online
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
            <div>
              <Link
                href="/ventas"
                className="inline-flex items-center gap-2 text-emerald-800 hover:text-emerald-950 text-sm mb-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Seguir agregando semillas
              </Link>
              <h1 className="text-5xl text-emerald-900 font-serif">Tu Pedido</h1>
            </div>

            <button
              type="button"
              onClick={clearCart}
              className="self-start sm:self-auto text-sm text-red-700 hover:text-red-900 border border-red-200 bg-white px-4 py-2 rounded-lg transition-colors"
            >
              Vaciar carrito
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow-md p-6 border-2 border-amber-200 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
                >
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    className="w-full sm:w-28 h-40 sm:h-28 object-cover rounded-lg border border-amber-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-2xl font-serif text-emerald-900">{item.name}</h2>
                        {item.unit && (
                          <p className="text-sm text-emerald-700">{item.unit}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        aria-label={`Eliminar ${item.name}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border-2 border-gray-300 rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-3 py-2 hover:bg-amber-50 text-emerald-900"
                            aria-label="Restar unidad"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={item.stock}
                            value={item.quantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!Number.isNaN(val)) {
                                updateQuantity(item.id, val);
                              }
                            }}
                            aria-label={`Cantidad de ${item.name}`}
                            className="w-14 text-center font-semibold text-emerald-900 py-1.5 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                            className="px-3 py-2 hover:bg-amber-50 text-emerald-900 disabled:opacity-40"
                            aria-label="Sumar unidad"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <span className="text-xs text-gray-500">
                          Máx: {item.stock} disp.
                        </span>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          ${Number(item.price).toLocaleString('es-AR')} c/u
                        </p>
                        <p className="text-2xl font-serif text-emerald-800">
                          ${(item.price * item.quantity).toLocaleString('es-AR')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white rounded-lg shadow-xl p-8 border-2 border-amber-200 sticky top-24">
                <CheckoutForm
                  onOrderSuccess={(order, waUrl) => setCompletedReceipt({ order, waUrl })}
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
