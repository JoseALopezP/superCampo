"use client";
import { ImageWithFallback } from './common/ImageWithFallback';
import { useSite } from '@/context/SiteContext';
import { getIconComponent } from '@/lib/iconMap';
import { Award } from 'lucide-react';

export function About() {
  const { siteData } = useSite();
  const { about } = siteData;

  return (
    <section id="nosotros" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-5xl mb-6 text-emerald-900 font-serif">{about.title}</h2>
            {about.paragraph1 && (
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">{about.paragraph1}</p>
            )}
            {about.paragraph2 && (
              <p className="text-lg text-gray-700 mb-8 leading-relaxed">{about.paragraph2}</p>
            )}

            <div className="grid grid-cols-2 gap-6">
              {(about.values || []).map((val) => {
                const Icon = getIconComponent(val.icon, Award);
                return (
                  <div key={val.id} className="border-l-4 border-amber-500 pl-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-6 h-6 text-emerald-700 flex-shrink-0" />
                      <h3 className="text-xl text-emerald-900">{val.title}</h3>
                    </div>
                    <p className="text-gray-600">{val.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="rounded-lg overflow-hidden shadow-2xl border-8 border-amber-100">
              <ImageWithFallback
                src={about.image}
                alt={about.imageAlt || about.title}
                loading="lazy"
                className="w-full h-[500px] object-cover"
              />
            </div>
            {(about.badgeNumber || about.badgeText) && (
              <div className="absolute -bottom-6 -left-6 bg-emerald-800 text-white p-8 rounded-lg shadow-xl max-w-xs">
                <p className="text-4xl mb-2">{about.badgeNumber}</p>
                <p className="text-lg">{about.badgeText}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
