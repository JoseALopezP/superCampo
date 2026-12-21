"use client";
import { useCart } from '@/context/CartContext';
import { X, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { ImageWithFallback } from './common/ImageWithFallback';

export function CartHover() {
  const { cart, removeFromCart, getTotalPrice } = useCart();

  if (cart.length === 0) {
    return (
      <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-2xl border-2 border-amber-200 p-6 z-50 text-center">
        <ShoppingBag className="w-8 h-8 text-emerald-700 mx-auto mb-2 opacity-60" />
        <p className="text-gray-600 text-sm">Tu carrito está vacío</p>
        <Link
          href="/ventas"
          className="mt-3 inline-block text-sm text-emerald-800 hover:text-emerald-900 underline"
        >
          Explorar semillas disponibles
        </Link>
      </div>
    );
  }

  return (
    <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-2xl border-2 border-amber-200 z-50 max-h-[500px] overflow-y-auto text-gray-800">
      <div className="p-4">
        <h3 className="text-lg font-serif text-emerald-900 mb-4">Tu Carrito</h3>
        <div className="space-y-3">
          {cart.map((item) => (
            <div key={item.id} className="flex gap-3 pb-3 border-b border-gray-200">
              <ImageWithFallback
                src={item.image}
                alt={item.name}
                className="w-16 h-16 object-cover rounded border border-amber-200 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm text-emerald-900 font-medium truncate">{item.name}</h4>
                <p className="text-xs text-gray-600">
                  {item.quantity} x ${item.price.toLocaleString('es-AR')}
                </p>
                <p className="text-sm text-emerald-700 font-medium">
                  ${(item.price * item.quantity).toLocaleString('es-AR')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(item.id)}
                className="text-red-600 hover:text-red-800 p-1 self-start"
                aria-label={`Quitar ${item.name}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t-2 border-amber-200">
          <div className="flex justify-between mb-4 items-center">
            <span className="font-serif text-emerald-900">Total estimado:</span>
            <span className="text-lg font-semibold text-emerald-800">
              ${getTotalPrice().toLocaleString('es-AR')}
            </span>
          </div>
          <Link
            href="/carrito"
            className="block w-full bg-emerald-700 text-white text-center py-3 rounded-lg hover:bg-emerald-800 transition-colors"
          >
            Finalizar Pedido
          </Link>
        </div>
      </div>
    </div>
  );
}
