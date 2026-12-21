export const DEFAULT_SITE_DATA = {
  seo: {
    siteTitle: 'Título SEO de la página principal para buscadores',
    shopTitle: 'Título SEO de la página de ventas online',
    metaDescription:
      'Descripción meta de la portada: resumen breve de la empresa y sus productos que se muestra debajo del enlace en los resultados de búsqueda.',
    shopMetaDescription:
      'Descripción meta de la tienda online: resumen del catálogo de ventas, modalidades comerciales y envíos.',
    keywords:
      'palabras clave del rubro separadas por coma, categoría principal, ubicación geográfica',
    canonicalUrl: 'https://tudominio.com.ar',
    ogTitle: 'Título de vista previa al compartir el enlace por WhatsApp o redes',
    ogDescription:
      'Descripción breve que acompaña la tarjeta visual cuando se comparte el enlace del sitio.',
    ogImage:
      'https://images.unsplash.com/photo-1633024291242-ca3a2bda4f9d?auto=format&fit=crop&w=1200&q=80',
    robotsIndex: true,
    businessSchema: {
      legalName: 'Razón social o denominación legal de la empresa',
      foundingYear: 'Año de inicio de actividades',
      streetAddress: 'Calle, ruta o numeración del domicilio comercial',
      locality: 'San Juan',
      region: 'San Juan',
      postalCode: 'J5400',
      country: 'AR',
      priceRange: '$$',
      openingHours: 'Mo-Fr 08:00-18:00, Sa 08:00-13:00',
    },
  },
  brand: {
    name: 'Nombre de la Empresa',
    tagline: 'Bajada corta o especialidad comercial',
    logoIconUrl: '',
    whatsappNumber: '5492644837291',
    primaryPhone: '+54 9 264 483-7291',
    secondaryPhone: 'Línea telefónica secundaria o alternativa',
    primaryEmail: 'contacto@tudominio.com.ar',
    salesEmail: 'ventas@tudominio.com.ar',
    addressLine1: 'Dirección física del establecimiento o local comercial',
    addressLine2: 'San Juan, Argentina',
    scheduleWeekdays: 'Días y horario de atención habitual',
    scheduleSaturday: 'Horario de atención de fin de semana o guardia',
    facebookUrl: '',
    instagramUrl: '',
    linkedinUrl: '',
    footerDescription:
      'Resumen institucional breve que aparece en la primera columna del pie de página.',
    copyrightText: 'Texto de derechos reservados del pie de página',
    footerBadges: 'Línea inferior de atributos o garantías comerciales del negocio',
  },
  hero: {
    title: 'Título Principal de Portada',
    subtitle: 'Subtítulo destacado con la propuesta principal del negocio',
    description:
      'Párrafo descriptivo de bienvenida que explica qué ofrece la empresa, a quiénes abastece y cuál es su alcance comercial.',
    backgroundImage:
      'https://images.unsplash.com/photo-1633024291242-ca3a2bda4f9d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    imageAlt: 'Descripción visual de la imagen de portada para buscadores',
  },
  showcase: {
    sectionTitle: 'Título de Sección de Muestras',
    sectionSubtitle:
      'Subtítulo explicativo de las líneas o muestras destacadas que se exhiben en la página principal.',
    ctaText: 'Texto del botón de cada muestra',
    items: [
      {
        id: 'sample-1',
        name: 'Muestra Destacada 1',
        description: 'Descripción breve de las características de esta primera línea o muestra.',
        image:
          'https://images.unsplash.com/photo-1683248892987-7b6181dfd718?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
        imageAlt: 'Descripción de imagen de la muestra 1',
        icon: 'Wheat',
        categoryFilter: 'Categoría 1',
      },
      {
        id: 'sample-2',
        name: 'Muestra Destacada 2',
        description: 'Descripción breve de las características de esta segunda línea o muestra.',
        image:
          'https://images.unsplash.com/photo-1635843107983-264f83647ba3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
        imageAlt: 'Descripción de imagen de la muestra 2',
        icon: 'Leaf',
        categoryFilter: 'Categoría 2',
      },
      {
        id: 'sample-3',
        name: 'Muestra Destacada 3',
        description: 'Descripción breve de las características de esta tercera línea o muestra.',
        image:
          'https://images.unsplash.com/photo-1715865989413-d69314ac1902?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
        imageAlt: 'Descripción de imagen de la muestra 3',
        icon: 'Sun',
        categoryFilter: 'Categoría 3',
      },
      {
        id: 'sample-4',
        name: 'Muestra Destacada 4',
        description: 'Descripción breve de las características de esta cuarta línea o muestra.',
        image:
          'https://images.unsplash.com/photo-1592864554447-5e40d96e2b21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
        imageAlt: 'Descripción de imagen de la muestra 4',
        icon: 'Trees',
        categoryFilter: 'Categoría 4',
      },
    ],
  },
  about: {
    title: 'Título de Sección Institucional',
    paragraph1:
      'Primer párrafo institucional: espacio para presentar la historia de la empresa, su trayectoria y su actividad principal.',
    paragraph2:
      'Segundo párrafo institucional: espacio para describir la metodología de trabajo, estándares de calidad y compromiso con el cliente.',
    image:
      'https://images.unsplash.com/photo-1669506920388-83fe607aef87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
    imageAlt: 'Descripción de la fotografía institucional',
    badgeNumber: 'Cifra',
    badgeText: 'Indicador destacado sobre la fotografía institucional',
    values: [
      {
        id: 'val-1',
        title: 'Pilar Institucional 1',
        description: 'Detalle breve del primer atributo diferencial',
        icon: 'Award',
      },
      {
        id: 'val-2',
        title: 'Pilar Institucional 2',
        description: 'Detalle breve del segundo atributo diferencial',
        icon: 'Users',
      },
      {
        id: 'val-3',
        title: 'Pilar Institucional 3',
        description: 'Detalle breve del tercer atributo diferencial',
        icon: 'TrendingUp',
      },
      {
        id: 'val-4',
        title: 'Pilar Institucional 4',
        description: 'Detalle breve del cuarto atributo diferencial',
        icon: 'Heart',
      },
    ],
  },
  coverage: {
    title: 'Título de Cobertura y Logística',
    subtitle: 'Subtítulo sobre el alcance territorial, entregas y distribución.',
    regionsTitle: 'Título del Listado de Zonas o Provincias Cubiertas',
    features: [
      {
        id: 'cov-1',
        title: 'Servicio Logístico 1',
        description: 'Descripción de la primera modalidad de envío o entrega disponible.',
        icon: 'Truck',
      },
      {
        id: 'cov-2',
        title: 'Servicio Logístico 2',
        description: 'Descripción de la segunda opción de retiro o puntos de distribución.',
        icon: 'Package',
      },
      {
        id: 'cov-3',
        title: 'Respaldo Comercial',
        description: 'Descripción de las garantías o condiciones de despacho.',
        icon: 'CheckCircle',
      },
    ],
    regions: [
      { id: 'reg-1', name: 'San Juan', coverage: '100%' },
      { id: 'reg-2', name: 'Mendoza', coverage: '100%' },
      { id: 'reg-3', name: 'San Luis', coverage: '95%' },
      { id: 'reg-4', name: 'Córdoba', coverage: '95%' },
    ],
  },
  contact: {
    title: 'Título de Sección de Contacto',
    subtitle:
      'Subtítulo que orienta al visitante para enviar su consulta y elegir cómo desea recibir respuesta.',
    formTitle: 'Título del Formulario de Consulta',
    submitButtonText: 'Enviar Consulta',
    successMessage:
      'Mensaje de confirmación que se muestra en pantalla al registrar correctamente la consulta.',
    contactMethods: [
      'WhatsApp',
      'Llamada telefónica',
      'Correo electrónico',
    ],
    provinces: [
      'San Juan',
      'Mendoza',
      'San Luis',
      'Córdoba',
      'Buenos Aires',
      'Santa Fe',
      'La Rioja',
      'Otra provincia',
    ],
  },
  shop: {
    title: 'Título del Catálogo de Ventas Online',
    subtitle: 'Subtítulo con información general sobre disponibilidad, tipos de venta y envíos.',
    saleTypes: [
      'Venta Minorista',
      'Venta Mayorista',
      'Venta por Volumen',
    ],
    paymentMethods: [
      'Transferencia bancaria',
      'Efectivo / Contado',
      'A coordinar con administración',
    ],
    deliveryMethods: [
      'Envío a domicilio / establecimiento',
      'Retiro en punto de entrega',
      'Retiro en depósito comercial',
    ],
    checkoutNote:
      'Nota aclaratoria visible antes de confirmar la compra sobre reserva de stock y coordinación final por WhatsApp.',
    products: [
      {
        id: 'prod-1',
        name: 'Nombre del Producto 1',
        category: 'Categoría 1',
        unit: 'Unidad o presentación de venta',
        saleTypes: ['Venta Minorista', 'Venta Mayorista'],
        specs: 'Especificaciones técnicas o datos clave del producto',
        description:
          'Descripción detallada del producto, sus características principales y condiciones de comercialización.',
        price: 45000,
        stock: 100,
        active: true,
        featured: true,
        image:
          'https://images.unsplash.com/photo-1683248892987-7b6181dfd718?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      },
      {
        id: 'prod-2',
        name: 'Nombre del Producto 2',
        category: 'Categoría 2',
        unit: 'Unidad o presentación de venta',
        saleTypes: ['Venta Mayorista', 'Venta por Volumen'],
        specs: 'Especificaciones técnicas o datos clave del producto',
        description:
          'Descripción detallada del producto, sus características principales y condiciones de comercialización.',
        price: 85000,
        stock: 60,
        active: true,
        featured: true,
        image:
          'https://images.unsplash.com/photo-1635843107983-264f83647ba3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080',
      },
    ],
  },
  notifications: {
    enabledForSales: false,
    enabledForContacts: false,
    sendToCustomerEmail: true,
    adminRecipientEmail: '',
    salesSubject: 'Confirmación de pedido registrado',
    salesCustomText:
      'Texto personalizado configurable por el administrador que encabeza el correo enviado al registrar una venta.',
    contactSubject: 'Confirmación de consulta recibida',
    contactCustomText:
      'Texto personalizado configurable por el administrador que encabeza el correo enviado al registrar una consulta de contacto.',
  },
  updatedAt: '2026-01-01T00:00:00.000Z',
};

/**
 * Fusiona profundamente los datos guardados en Firestore con la estructura base.
 */
export function mergeSiteData(saved) {
  if (!saved || typeof saved !== 'object') return DEFAULT_SITE_DATA;

  return {
    ...DEFAULT_SITE_DATA,
    ...saved,
    seo: {
      ...DEFAULT_SITE_DATA.seo,
      ...(saved.seo || {}),
      businessSchema: {
        ...DEFAULT_SITE_DATA.seo.businessSchema,
        ...(saved.seo?.businessSchema || {}),
      },
    },
    brand: {
      ...DEFAULT_SITE_DATA.brand,
      ...(saved.brand || {}),
    },
    hero: {
      ...DEFAULT_SITE_DATA.hero,
      ...(saved.hero || {}),
    },
    showcase: {
      ...DEFAULT_SITE_DATA.showcase,
      ...(saved.showcase || {}),
      items: Array.isArray(saved.showcase?.items)
        ? saved.showcase.items
        : DEFAULT_SITE_DATA.showcase.items,
    },
    about: {
      ...DEFAULT_SITE_DATA.about,
      ...(saved.about || {}),
      values: Array.isArray(saved.about?.values)
        ? saved.about.values
        : DEFAULT_SITE_DATA.about.values,
    },
    coverage: {
      ...DEFAULT_SITE_DATA.coverage,
      ...(saved.coverage || {}),
      features: Array.isArray(saved.coverage?.features)
        ? saved.coverage.features
        : DEFAULT_SITE_DATA.coverage.features,
      regions: Array.isArray(saved.coverage?.regions)
        ? saved.coverage.regions
        : DEFAULT_SITE_DATA.coverage.regions,
    },
    contact: {
      ...DEFAULT_SITE_DATA.contact,
      ...(saved.contact || {}),
      contactMethods:
        Array.isArray(saved.contact?.contactMethods) && saved.contact.contactMethods.length > 0
          ? saved.contact.contactMethods
          : DEFAULT_SITE_DATA.contact.contactMethods,
      provinces:
        Array.isArray(saved.contact?.provinces) && saved.contact.provinces.length > 0
          ? saved.contact.provinces
          : DEFAULT_SITE_DATA.contact.provinces,
    },
    shop: {
      ...DEFAULT_SITE_DATA.shop,
      ...(saved.shop || {}),
      saleTypes:
        Array.isArray(saved.shop?.saleTypes) && saved.shop.saleTypes.length > 0
          ? saved.shop.saleTypes
          : DEFAULT_SITE_DATA.shop.saleTypes,
      paymentMethods:
        Array.isArray(saved.shop?.paymentMethods) && saved.shop.paymentMethods.length > 0
          ? saved.shop.paymentMethods
          : DEFAULT_SITE_DATA.shop.paymentMethods,
      deliveryMethods:
        Array.isArray(saved.shop?.deliveryMethods) && saved.shop.deliveryMethods.length > 0
          ? saved.shop.deliveryMethods
          : DEFAULT_SITE_DATA.shop.deliveryMethods,
      products: Array.isArray(saved.shop?.products)
        ? saved.shop.products
        : DEFAULT_SITE_DATA.shop.products,
    },
    notifications: {
      ...DEFAULT_SITE_DATA.notifications,
      ...(saved.notifications || {}),
    },
  };
}
