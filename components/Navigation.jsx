"use client";
import { Phone, Mail, ShoppingCart, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useSite } from '@/context/SiteContext';
import { useState } from 'react';
import { CartHover } from './CartHover';
import { BrandIcon } from './common/BrandIcon';
import { buildDirectWhatsappUrl } from '@/lib/whatsapp';

export function Navigation() {
  const pathname = usePathname();
  const { getTotalItems, hydrated } = useCart();
  const { siteData } = useSite();
  const [showCartHover, setShowCartHover] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const brand = siteData.brand;
  const totalItems = hydrated ? getTotalItems() : 0;
  const whatsappUrl = buildDirectWhatsappUrl(brand.whatsappNumber || brand.primaryPhone);

  const isActive = (path) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  const isAdminRoute = pathname.startsWith('/admin');
  const showCartIcon =
    !isAdminRoute && (pathname === '/ventas' || pathname === '/carrito' || totalItems > 0);

  return (
    <header className="bg-emerald-800 text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <BrandIcon className="w-10 h-10 text-amber-400" syncFavicon />
            <div>
              <span className="block text-2xl text-white font-serif leading-tight">
                {brand.name}
              </span>
              <p className="text-sm text-amber-200">{brand.tagline}</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8" aria-label="Navegación principal">
            <Link
              href="/"
              className={`hover:text-amber-300 transition-colors ${
                isActive('/') ? 'text-amber-300 font-medium' : ''
              }`}
            >
              Inicio
            </Link>
            {pathname === '/' && (
              <>
                <a href="#productos" className="hover:text-amber-300 transition-colors">
                  Productos
                </a>
                <a href="#nosotros" className="hover:text-amber-300 transition-colors">
                  Nosotros
                </a>
                <a href="#cobertura" className="hover:text-amber-300 transition-colors">
                  Cobertura
                </a>
                <a href="#contacto" className="hover:text-amber-300 transition-colors">
                  Contacto
                </a>
              </>
            )}
            <Link
              href="/ventas"
              className={`hover:text-amber-300 transition-colors ${
                isActive('/ventas') ? 'text-amber-300 font-medium' : ''
              }`}
            >
              Ventas
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex items-center gap-4 text-sm">
              {brand.primaryPhone && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-amber-200 transition-colors"
                  title="Abrir conversación en WhatsApp"
                >
                  <Phone className="w-4 h-4 text-amber-300" />
                  <span>{brand.primaryPhone}</span>
                </a>
              )}
              {brand.primaryEmail && (
                <a
                  href={`mailto:${brand.primaryEmail}`}
                  className="flex items-center gap-2 hover:text-amber-200 transition-colors"
                >
                  <Mail className="w-4 h-4 text-amber-300" />
                  <span>{brand.primaryEmail}</span>
                </a>
              )}
            </div>

            {showCartIcon && (
              <div
                className="relative py-1"
                onMouseEnter={() => setShowCartHover(true)}
                onMouseLeave={() => setShowCartHover(false)}
              >
                <Link
                  href="/carrito"
                  className="relative flex items-center gap-2 px-2 py-1 rounded hover:bg-emerald-700 transition-colors"
                  aria-label={`Ver carrito (${totalItems} productos)`}
                >
                  <ShoppingCart className="w-6 h-6 text-amber-300" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-amber-400 text-emerald-900 text-xs font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Link>
                {showCartHover && (
                  <div className="hidden md:block">
                    <CartHover />
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded hover:bg-emerald-700 text-amber-300 transition-colors"
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="md:hidden mt-4 pt-4 border-t border-emerald-700 flex flex-col gap-3 pb-2"
            aria-label="Navegación móvil"
          >
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`py-2 hover:text-amber-300 transition-colors ${
                isActive('/') ? 'text-amber-300 font-medium' : ''
              }`}
            >
              Inicio
            </Link>
            {pathname === '/' && (
              <>
                <a
                  href="#productos"
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-amber-100 hover:text-amber-300 transition-colors"
                >
                  Productos
                </a>
                <a
                  href="#nosotros"
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-amber-100 hover:text-amber-300 transition-colors"
                >
                  Nosotros
                </a>
                <a
                  href="#cobertura"
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-amber-100 hover:text-amber-300 transition-colors"
                >
                  Cobertura
                </a>
                <a
                  href="#contacto"
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-amber-100 hover:text-amber-300 transition-colors"
                >
                  Contacto
                </a>
              </>
            )}
            <Link
              href="/ventas"
              onClick={() => setMobileOpen(false)}
              className={`py-2 hover:text-amber-300 transition-colors ${
                isActive('/ventas') ? 'text-amber-300 font-medium' : ''
              }`}
            >
              Ventas Online
            </Link>
            {brand.primaryPhone && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="py-2 text-amber-200 hover:text-amber-300 transition-colors flex items-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>{brand.primaryPhone} (WhatsApp)</span>
              </a>
            )}
            {!isAdminRoute && (
              <Link
                href="/carrito"
                onClick={() => setMobileOpen(false)}
                className="py-2 text-amber-200 hover:text-amber-300 transition-colors flex items-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Carrito ({totalItems})</span>
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
