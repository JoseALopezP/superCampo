import { getPublicSiteDataServer } from '@/lib/siteDataServer';
import { normalizeBaseUrl } from '@/lib/seo';

export default async function robots() {
  const { data } = await getPublicSiteDataServer();
  const baseUrl = normalizeBaseUrl(data?.seo?.canonicalUrl);
  const allowIndex = data?.seo?.robotsIndex !== false;

  return {
    rules: allowIndex
      ? [
          {
            userAgent: '*',
            allow: ['/', '/ventas'],
            disallow: ['/admin', '/admin/', '/carrito', '/api/'],
          },
        ]
      : [
          {
            userAgent: '*',
            disallow: '/',
          },
        ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
