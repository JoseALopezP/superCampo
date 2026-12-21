export function normalizeBaseUrl(rawUrl) {
  const fallback = process.env.NEXT_PUBLIC_SITE_URL || 'https://supercampo.com.ar';
  if (!rawUrl || typeof rawUrl !== 'string') return fallback.replace(/\/+$/, '');
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export function buildSiteMetadata(siteData, page = 'home') {
  const seo = siteData?.seo || {};
  const brand = siteData?.brand || {};
  const baseUrl = normalizeBaseUrl(seo.canonicalUrl);

  const isShop = page === 'shop';
  const title = isShop
    ? seo.shopTitle || `Ventas Online | ${brand.name || 'Super Campo'}`
    : seo.siteTitle || `${brand.name || 'Super Campo'} - ${brand.tagline || 'Semillas Certificadas'}`;

  const description = isShop
    ? seo.shopMetaDescription || seo.metaDescription
    : seo.metaDescription;

  const canonicalPath = isShop ? '/ventas' : '/';
  const canonicalFull = `${baseUrl}${canonicalPath === '/' ? '' : canonicalPath}`;

  const keywordsArray = (seo.keywords || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  const shouldIndex = seo.robotsIndex !== false;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords: keywordsArray,
    applicationName: brand.name || 'Catálogo Online',
    category: 'business',
    ...(brand.logoIconUrl
      ? {
          icons: {
            icon: brand.logoIconUrl,
            shortcut: brand.logoIconUrl,
            apple: brand.logoIconUrl,
          },
        }
      : {}),
    alternates: {
      canonical: canonicalFull,
    },
    robots: {
      index: shouldIndex,
      follow: shouldIndex,
      googleBot: {
        index: shouldIndex,
        follow: shouldIndex,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'es_AR',
      url: canonicalFull,
      siteName: brand.name || 'Super Campo',
      title: isShop ? title : seo.ogTitle || title,
      description: isShop ? description : seo.ogDescription || description,
      images: seo.ogImage
        ? [
            {
              url: seo.ogImage,
              width: 1200,
              height: 630,
              alt: brand.name || 'Super Campo - Semillas Certificadas',
            },
          ]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: isShop ? title : seo.ogTitle || title,
      description: isShop ? description : seo.ogDescription || description,
      images: seo.ogImage ? [seo.ogImage] : [],
    },
  };
}

export function buildHomeJsonLd(siteData) {
  const seo = siteData?.seo || {};
  const brand = siteData?.brand || {};
  const schema = seo.businessSchema || {};
  const baseUrl = normalizeBaseUrl(seo.canonicalUrl);

  const sameAs = [brand.facebookUrl, brand.instagramUrl, brand.linkedinUrl].filter(Boolean);
  const areaServed = (siteData?.coverage?.regions || []).map((reg) => ({
    '@type': 'AdministrativeArea',
    name: `${reg.name}, Argentina`,
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        '@id': `${baseUrl}/#organization`,
        name: brand.name || 'Super Campo',
        legalName: schema.legalName || brand.name || 'Super Campo',
        description: seo.metaDescription,
        url: baseUrl,
        telephone: brand.primaryPhone,
        email: brand.primaryEmail,
        foundingDate: schema.foundingYear || '1992',
        priceRange: schema.priceRange || '$$',
        image: seo.ogImage || siteData?.hero?.backgroundImage,
        address: {
          '@type': 'PostalAddress',
          streetAddress: schema.streetAddress || brand.addressLine1,
          addressLocality: schema.locality || 'Rosario',
          addressRegion: schema.region || 'Santa Fe',
          postalCode: schema.postalCode || 'S2000',
          addressCountry: schema.country || 'AR',
        },
        openingHours: schema.openingHours || 'Mo-Fr 08:00-18:00, Sa 08:00-13:00',
        areaServed,
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: brand.name || 'Super Campo',
        description: seo.metaDescription,
        inLanguage: 'es-AR',
        publisher: {
          '@id': `${baseUrl}/#organization`,
        },
      },
    ],
  };
}

export function buildShopJsonLd(siteData) {
  const seo = siteData?.seo || {};
  const brand = siteData?.brand || {};
  const baseUrl = normalizeBaseUrl(seo.canonicalUrl);
  const activeProducts = (siteData?.shop?.products || []).filter((p) => p.active !== false);

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: seo.shopTitle || `Ventas Online | ${brand.name || 'Super Campo'}`,
    description: seo.shopMetaDescription || seo.metaDescription,
    url: `${baseUrl}/ventas`,
    inLanguage: 'es-AR',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: activeProducts.length,
      itemListElement: activeProducts.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: product.name,
          description: product.description,
          image: product.image,
          category: product.category || 'Semillas Agrícolas',
          brand: {
            '@type': 'Brand',
            name: brand.name || 'Super Campo',
          },
          offers: {
            '@type': 'Offer',
            url: `${baseUrl}/ventas`,
            priceCurrency: 'ARS',
            price: Number(product.price) || 0,
            availability:
              Number(product.stock) > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
            seller: {
              '@type': 'Organization',
              name: brand.name || 'Super Campo',
            },
          },
        },
      })),
    },
  };
}
