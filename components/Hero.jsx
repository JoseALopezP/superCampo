"use client";
import { ImageWithFallback } from './common/ImageWithFallback';
import { BrandIcon } from './common/BrandIcon';
import { useSite } from '@/context/SiteContext';

export function Hero() {
  const { siteData } = useSite();
  const { hero } = siteData;

  return (
    <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <ImageWithFallback
          src={hero.backgroundImage}
          alt={hero.imageAlt || hero.title}
          loading="eager"
          fetchPriority="high"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center text-white">
        <div className="flex items-center justify-center mb-6">
          <BrandIcon className="w-16 h-16 text-amber-400" />
        </div>
        <h1 className="text-6xl mb-6 text-white font-serif">{hero.title}</h1>
        <p className="text-2xl mb-8 text-amber-100">{hero.subtitle}</p>
        <p className="text-xl max-w-2xl mx-auto text-gray-200">{hero.description}</p>
      </div>
    </section>
  );
}
