import { getPublicSiteDataServer } from '@/lib/siteDataServer';
import { normalizeBaseUrl } from '@/lib/seo';

export default async function sitemap() {
  const { data } = await getPublicSiteDataServer();
  const baseUrl = normalizeBaseUrl(data?.seo?.canonicalUrl);
  const lastModified = data?.updatedAt ? new Date(data.updatedAt) : new Date();

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/ventas`,
      lastModified,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];
}
