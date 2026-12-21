"use client";
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import Link from 'next/link';
import { ImageWithFallback } from './common/ImageWithFallback';
import { useSite } from '@/context/SiteContext';
import { getIconComponent } from '@/lib/iconMap';

export function ProductCarousel() {
  const { siteData } = useSite();
  const { showcase } = siteData;
  const items = showcase.items || [];

  if (items.length === 0) {
    return null;
  }

  const desktopSlides = Math.min(3, items.length);
  const tabletSlides = Math.min(2, items.length);

  const settings = {
    dots: true,
    infinite: items.length > desktopSlides,
    speed: 500,
    slidesToShow: desktopSlides,
    slidesToScroll: 1,
    autoplay: items.length > 1,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: tabletSlides,
          slidesToScroll: 1,
          infinite: items.length > tabletSlides,
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: items.length > 1,
        },
      },
    ],
  };

  const renderCard = (product) => {
    const Icon = getIconComponent(product.icon);
    const targetHref = product.categoryFilter
      ? `/ventas?categoria=${encodeURIComponent(product.categoryFilter)}`
      : '/ventas';

    return (
      <div key={product.id} className="px-3 h-full">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden border-2 border-amber-200 hover:shadow-xl transition-shadow h-full flex flex-col">
          <div className="relative h-64 overflow-hidden">
            <ImageWithFallback
              src={product.image}
              alt={product.imageAlt || product.name}
              loading="lazy"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute top-4 right-4 bg-emerald-800 p-3 rounded-full">
              <Icon className="w-6 h-6 text-amber-300" />
            </div>
          </div>
          <div className="p-6 flex-1 flex flex-col">
            <h3 className="text-2xl mb-3 text-emerald-900">{product.name}</h3>
            <p className="text-gray-600 leading-relaxed flex-1">{product.description}</p>
            <Link
              href={targetHref}
              className="mt-4 block text-center w-full bg-emerald-700 text-white py-3 rounded hover:bg-emerald-800 transition-colors"
            >
              {showcase.ctaText || 'Más Información'}
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="productos" className="py-20 bg-gradient-to-b from-amber-50 to-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl mb-4 text-emerald-900 font-serif">{showcase.sectionTitle}</h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">{showcase.sectionSubtitle}</p>
        </div>

        {items.length <= 3 ? (
          <div
            className={`grid gap-6 ${
              items.length === 1
                ? 'max-w-md mx-auto grid-cols-1'
                : items.length === 2
                ? 'max-w-4xl mx-auto grid-cols-1 md:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {items.map((item) => renderCard(item))}
          </div>
        ) : (
          <Slider {...settings}>{items.map((item) => renderCard(item))}</Slider>
        )}
      </div>
    </section>
  );
}
