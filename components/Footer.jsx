"use client";
import Link from 'next/link';
import { Facebook, Instagram, Linkedin } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { BrandIcon } from './common/BrandIcon';
import { buildDirectWhatsappUrl } from '@/lib/whatsapp';

export function Footer() {
  const { siteData } = useSite();
  const { brand, showcase } = siteData;
  const sampleNames = (showcase.items || []).slice(0, 5);
  const whatsappUrl = buildDirectWhatsappUrl(brand.whatsappNumber || brand.primaryPhone);

  return (
    <footer className="bg-emerald-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <BrandIcon className="w-8 h-8 text-amber-400" />
              <div>
                <h3 className="text-xl text-white font-serif">{brand.name}</h3>
                <p className="text-sm text-amber-200">{brand.tagline}</p>
              </div>
            </div>
            <p className="text-amber-100 text-sm leading-relaxed">{brand.footerDescription}</p>
          </div>

          <div>
            <h4 className="text-lg mb-4 text-white">Enlaces Rápidos</h4>
            <ul className="space-y-2 text-amber-100">
              <li>
                <Link href="/#inicio" className="hover:text-amber-300 transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link href="/#productos" className="hover:text-amber-300 transition-colors">
                  Productos
                </Link>
              </li>
              <li>
                <Link href="/#nosotros" className="hover:text-amber-300 transition-colors">
                  Nosotros
                </Link>
              </li>
              <li>
                <Link href="/#cobertura" className="hover:text-amber-300 transition-colors">
                  Cobertura
                </Link>
              </li>
              <li>
                <Link href="/ventas" className="hover:text-amber-300 transition-colors">
                  Ventas Online
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg mb-4 text-white">Productos</h4>
            <ul className="space-y-2 text-amber-100">
              {sampleNames.map((item) => (
                <li key={item.id}>
                  <Link
                    href={
                      item.categoryFilter
                        ? `/ventas?categoria=${encodeURIComponent(item.categoryFilter)}`
                        : '/ventas'
                    }
                    className="hover:text-amber-300 transition-colors"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg mb-4 text-white">Seguinos</h4>
            <div className="flex gap-4">
              <a
                href={brand.facebookUrl || '#contacto'}
                target={brand.facebookUrl ? '_blank' : undefined}
                rel={brand.facebookUrl ? 'noopener noreferrer' : undefined}
                className="bg-emerald-800 p-3 rounded-full hover:bg-emerald-700 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href={brand.instagramUrl || '#contacto'}
                target={brand.instagramUrl ? '_blank' : undefined}
                rel={brand.instagramUrl ? 'noopener noreferrer' : undefined}
                className="bg-emerald-800 p-3 rounded-full hover:bg-emerald-700 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={brand.linkedinUrl || '#contacto'}
                target={brand.linkedinUrl ? '_blank' : undefined}
                rel={brand.linkedinUrl ? 'noopener noreferrer' : undefined}
                className="bg-emerald-800 p-3 rounded-full hover:bg-emerald-700 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
            <div className="mt-6 space-y-1">
              {brand.primaryPhone && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-amber-100 hover:text-amber-300 text-sm transition-colors"
                >
                  {brand.primaryPhone}
                </a>
              )}
              {brand.primaryEmail && (
                <p className="text-amber-100 text-sm">{brand.primaryEmail}</p>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-emerald-800 pt-8 text-center text-amber-100 text-sm">
          <p>{brand.copyrightText}</p>
          {brand.footerBadges && <p className="mt-2">{brand.footerBadges}</p>}
        </div>
      </div>
    </footer>
  );
}
