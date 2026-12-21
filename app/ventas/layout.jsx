import { getPublicSiteDataServer } from '@/lib/siteDataServer';
import { buildSiteMetadata, buildShopJsonLd } from '@/lib/seo';

export async function generateMetadata() {
  const { data } = await getPublicSiteDataServer();
  return buildSiteMetadata(data, 'shop');
}

export default async function VentasLayout({ children }) {
  const { data } = await getPublicSiteDataServer();
  const jsonLd = buildShopJsonLd(data);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
