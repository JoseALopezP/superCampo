import { Hero } from '@/components/Hero';
import { ProductCarousel } from '@/components/ProductCarousel';
import { About } from '@/components/About';
import { Coverage } from '@/components/Coverage';
import { Contact } from '@/components/Contact';
import { Footer } from '@/components/Footer';
import { getPublicSiteDataServer } from '@/lib/siteDataServer';
import { buildHomeJsonLd } from '@/lib/seo';

export default async function Home() {
  const { data } = await getPublicSiteDataServer();
  const jsonLd = buildHomeJsonLd(data);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="inicio">
        <Hero />
        <ProductCarousel />
        <About />
        <Coverage />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
