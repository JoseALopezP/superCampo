"use client";
import { MapPin, Truck } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { getIconComponent } from '@/lib/iconMap';

export function Coverage() {
  const { siteData } = useSite();
  const { coverage } = siteData;

  return (
    <section id="cobertura" className="py-20 bg-emerald-900 text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl mb-4 text-white font-serif">{coverage.title}</h2>
          <p className="text-xl text-amber-100 max-w-3xl mx-auto">{coverage.subtitle}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {(coverage.features || []).map((feature) => {
            const Icon = getIconComponent(feature.icon, Truck);
            return (
              <div
                key={feature.id}
                className="bg-emerald-800 p-8 rounded-lg text-center border-2 border-amber-400"
              >
                <div className="flex justify-center mb-4">
                  <Icon className="w-12 h-12 text-amber-300" />
                </div>
                <h3 className="text-2xl mb-3 text-white">{feature.title}</h3>
                <p className="text-amber-100">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {(coverage.regions || []).length > 0 && (
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8">
            <h3 className="text-3xl mb-8 text-center text-white font-serif">
              {coverage.regionsTitle}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {coverage.regions.map((region, index) => (
                <div
                  key={region.id || index}
                  className="flex items-center gap-3 bg-white/5 p-4 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <MapPin className="w-5 h-5 text-amber-300 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-white">{region.name}</p>
                    <p className="text-sm text-amber-200">Cobertura: {region.coverage}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
