"use client";
import { useEffect } from 'react';
import { Sprout } from 'lucide-react';
import { useSite } from '@/context/SiteContext';

/**
 * Renderiza el ícono personalizado subido desde administración o el ícono base,
 * y sincroniza dinámicamente el ícono de la pestaña del navegador (favicon).
 */
export function BrandIcon({ className = 'w-10 h-10 text-amber-400', syncFavicon = false }) {
  const { siteData } = useSite();
  const logoUrl = siteData.brand?.logoIconUrl;
  const brandName = siteData.brand?.name || 'Marca';

  useEffect(() => {
    if (!syncFavicon || typeof document === 'undefined') return;
    const href = logoUrl || '/icon.svg';
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = href;
  }, [logoUrl, syncFavicon]);

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`Ícono de ${brandName}`}
        className={`${className} object-contain flex-shrink-0`}
      />
    );
  }

  return <Sprout className={`${className} flex-shrink-0`} />;
}
