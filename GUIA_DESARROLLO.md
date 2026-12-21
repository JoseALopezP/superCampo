# Guía de Arquitectura, Diseño y Estándares de Desarrollo — Super Campo

Este documento constituye la referencia técnica obligatoria para cualquier iteración, mantenimiento o ampliación funcional sobre la aplicación web de **Super Campo**. Toda modificación futura debe respetar estrictamente los criterios establecidos a continuación.

---

## 1. Principios Rectores e Innegociables

1. **Identidad y Autoría Limpia**:
   - Todo código, comentario, metadato, texto de interfaz, mensaje de commit y documentación debe mantener un carácter estrictamente profesional y propio del equipo de ingeniería del proyecto.
   - Queda prohibido incluir referencias, marcas de agua, comentarios, nombres de paquetes o atribuciones a herramientas externas de generación o asistentes automatizados en cualquier parte del repositorio o de la interfaz.

2. **Fidelidad Absoluta al Lenguaje de Diseño**:
   - No alterar la identidad visual establecida. Cualquier pantalla, modal, formulario, notificación o componente nuevo debe imitar al detalle el sistema estético original:
     - **Paleta cromática**:
       - Verdes institucionales: `emerald-800` (cabeceras, medallas, encabezados de tabla), `emerald-900` (bloques institucionales oscuros, pie de página, barras fijas), `emerald-700` con hover `emerald-800` (botones de acción primaria).
       - Acentos cálidos: `amber-50` a `white` en degradados suaves (`bg-gradient-to-b from-amber-50 to-white`), bordes de tarjetas en `border-2 border-amber-200` (o `border-amber-400` sobre fondos oscuros), íconos y destaques en `amber-300` / `amber-400`, filetes laterales `border-l-4 border-amber-500`.
     - **Tipografía**:
       - Títulos y cifras destacadas con `font-serif` (`text-emerald-900` sobre fondos claros, `text-white` sobre fondos oscuros).
       - Cuerpo de texto, controles y etiquetas en sans-serif limpia (`text-gray-700`, `text-gray-600`, `text-amber-100`).
     - **Superficies y elevación**:
       - Contenedores `max-w-7xl mx-auto px-6`, tarjetas `bg-white rounded-lg shadow-lg` o `shadow-xl` con `border-2 border-amber-200`.

3. **Panel Administrativo Oculto (`/admin`)**:
   - **Nunca** agregar botones, enlaces, entradas de menú ni referencias visibles hacia `/admin` en ninguna página pública (`Navigation`, `Footer`, `sitemap.xml`, etc.).
   - El acceso se realiza exclusivamente ingresando la ruta `/admin` en el navegador y autenticándose mediante **Firebase Authentication (Email y Contraseña)**.
   - La ruta `/admin` (al igual que `/carrito`) debe permanecer siempre con `robots: { index: false, follow: false }` y bloqueada en `app/robots.js`.

4. **Ayuda Contextual e Indicadores sin Textos Prefabricados, Ejemplos ni Jerga de Desarrollo**:
   - Los textos base del sitio (`lib/defaultSiteData.js`), las sugerencias de campos (`placeholder`) y los botones de ayuda contextual (`components/common/InfoTooltip.jsx`) deben **indicar qué es cada bloque o dato** de forma directa, sin inventar textos narrativos prefabricados ni incluir listas de ejemplos.
   - **Prohibido mostrar detalles técnicos de desarrollo o infraestructura en la interfaz**: ningún cartel, alerta, botón ni tooltip visible en producción puede mencionar nombres de bases de datos, pesos de documentos en KB, cantidad de lecturas/escrituras, variables de entorno ni detalles internos de implementación. Esa información pertenece exclusivamente a la documentación técnica del repositorio.

5. **Control de Dimensiones de Imágenes e Ícono Editable (`lib/imageUtils.js` y `BrandIcon.jsx`)**:
   - Toda subida valida peso máximo de entrada y redimensiona automáticamente al formato WebP exacto de cada ubicación (`icon`: `128 × 128 px`, `hero`: `1600 × 900 px`, `card`: `800 × 600 px`, `about`: `1000 × 800 px`, `og`: `1200 × 630 px`).
   - El ícono subido en `brand.logoIconUrl` actualiza tanto la marca visual en la interfaz como el ícono de la pestaña del navegador (`favicon`).

6. **Notificaciones por Correo Opcionales (`/api/notify`)**:
   - Desactivadas por defecto y gobernadas por interruptores opcionales independientes para Ventas y Contactos, enviando únicamente al correo cargado y con asuntos y cuerpos de texto modificables desde `/admin`.

---

## 2. Arquitectura de Bajo Consumo en Firebase

Para minimizar lecturas, escrituras y costos operativos en Firebase, el sistema **no utiliza colecciones atomizadas por ítem**. En su lugar, consolida toda la información en **3 únicos documentos** dentro de la colección `app_data`:

### 2.1. Documento `app_data/public` (1 documento = todo el sitio público + tienda)
Contiene en un solo JSON:
- `seo`: Títulos, meta descripciones (portada y tienda), palabras clave, URL canónica, directiva de indexación, OpenGraph (`ogTitle`, `ogDescription`, `ogImage`) y datos estructurados de negocio local (`businessSchema`).
- `brand`: Nombre comercial, lema, número de WhatsApp receptor de pedidos, teléfonos, correos, dirección, horarios, redes sociales y textos del pie de página.
- `hero`: Título H1, subtítulo, descripción, imagen de fondo y atributo `alt`.
- `showcase`: Configuración y lista de muestras del carrusel de portada (`items`), permitiendo agregar, editar, reordenar o quitar muestras libremente.
- `about`: Historia institucional, imagen, insignia de trayectoria y tarjetas de valores.
- `coverage`: Tarjetas logísticas y listado editable de provincias con porcentaje de cobertura.
- `contact`: Textos de la sección, lista de provincias y **`contactMethods`** (lista de medios de contacto admitidos por el administrador que alimenta dinámicamente el desplegable del formulario público).
- `shop`: Encabezados de `/ventas`, modalidades de entrega, nota de checkout y el arreglo completo `products` con precios, presentaciones, especificaciones y stock.

**Estrategia de caché y consumo:**
- **SSR + Caché de Servidor (`lib/siteDataServer.js`)**: `unstable_cache` almacena `app_data/public` en el servidor Next.js (TTL 5 minutos + etiqueta `site-data`) e hidrata `SiteProvider` desde `app/layout.jsx`. Miles de visitas consumen **1 sola lectura de Firestore cada 5 minutos** y **0 lecturas adicionales en el navegador** durante la sesión (`sessionStorage`).
- **Invalidación instantánea (`app/api/revalidate/route.js`)**: Cada vez que el administrador pulsa *"Guardar Todo en Firebase"* (1 sola escritura) o se procesa un pedido con descuento de stock, se invoca `POST /api/revalidate` para refrescar al instante el HTML servido a usuarios y a Googlebot.

### 2.2. Documento `app_data/orders` (Pedidos consolidados)
- Almacena todos los pedidos en el arreglo `items`.
- Al confirmar una compra en `/ventas` o `/carrito`, se ejecuta una transacción sobre `app_data/public` para validar y descontar stock, se agrega el pedido mediante `arrayUnion` en `app_data/orders` (sin necesidad de leer pedidos previos desde el cliente público) y se abre WhatsApp con el resumen formateado (`lib/whatsapp.js`).

### 2.3. Documento `app_data/inquiries` (Consultas consolidadas)
- Almacena las consultas enviadas desde el formulario de portada en el arreglo `items` mediante `arrayUnion` (**0 lecturas y 1 escritura** por consulta enviada).
- Cada consulta registra los datos de la persona y el **medio de contacto preferido** elegido de la lista definida por el administrador.

### 2.4. Optimización de Imágenes (`lib/imageUtils.js`)
- Toda imagen subida desde el panel `/admin` pasa por compresión en cliente a formato **WebP** (`compressImageToWebP`) con cabeceras `Cache-Control: public,max-age=31536000,immutable` antes de alojarse en Firebase Storage, reduciendo entre un 75% y un 90% el peso y ancho de banda consumido.

---

## 3. Estándares de Tienda Online (`/ventas` y `/carrito`)

- Mantener el flujo de compra **lo más directo y sin fricción posible**:
  - Búsqueda instantánea, filtrado en un clic por cultivo (compatible con `?categoria=` desde el carrusel de portada) y ordenamiento por destacados, precio o stock.
  - Entrada numérica directa de cantidad además de botones `+` / `-` para facilitar compras mayoristas de bolsas de semillas.
  - Barra inferior flotante en `/ventas` con acceso a **Compra Rápida** (panel lateral en la misma vista) además de la vista completa en `/carrito`, compartiendo ambos el componente `components/CheckoutForm.jsx`.

---

## 4. Estándares de SEO Técnico

1. **Renderizado en Servidor (SSR / ISR)**:
   - Desplegar en entornos con soporte Next.js Server (Vercel o Firebase App Hosting) para que `generateMetadata()` en `app/layout.jsx` y `app/ventas/layout.jsx` entregue metadatos dinámicos reales en la respuesta HTML inicial.
2. **Jerarquía Semántica**:
   - Exactamente **un solo `<h1>` por URL** (`Hero` en `/`, título de tienda en `/ventas`, título de carrito en `/carrito`). El nombre de marca en `Navigation` debe permanecer como `<span>` estilizado.
   - Todas las imágenes editables deben incluir atributo `alt` descriptivo; la imagen del `Hero` mantiene `loading="eager"` y `fetchPriority="high"` para optimizar LCP.
3. **Datos Estructurados (JSON-LD)**:
   - Portada (`/`): `LocalBusiness` + `WebSite` generados en `lib/seo.js` (`buildHomeJsonLd`), incluyendo provincias atendidas (`areaServed`).
   - Tienda (`/ventas`): `CollectionPage` + `ItemList` de `Product` con `Offer` en `ARS` y estado `InStock` / `OutOfStock` (`buildShopJsonLd`).
4. **Indexación Controlada**:
   - `app/sitemap.js` expone únicamente rutas públicas canónicas (`/` y `/ventas`).
   - `app/robots.js` bloquea siempre `/admin`, `/carrito` y `/api/`.

---

## 5. Estructura de Archivos Clave

- `app/layout.jsx` — Layout raíz SSR, metadatos globales e hidratación inicial de `Providers`.
- `app/page.jsx` — Portada pública con inyección JSON-LD de negocio local.
- `app/ventas/` — Catálogo ágil de venta online, compra rápida lateral y JSON-LD de productos.
- `app/carrito/` — Resumen detallado de pedido y checkout con descuento de stock + WhatsApp.
- `app/admin/` — Panel privado con login Firebase Auth y pestañas modulares (`components/admin/*`).
- `app/api/revalidate/route.js` — Revalidación bajo demanda de caché SSR.
- `app/robots.js` y `app/sitemap.js` — Directivas dinámicas para motores de búsqueda.
- `context/SiteContext.jsx` — Lectura/escritura consolidada en Firestore y caché de sesión.
- `context/CartContext.jsx` — Estado del carrito sincronizado en `localStorage`.
- `lib/defaultSiteData.js` — Esquema base completo y fusión segura (`mergeSiteData`).
- `lib/seo.js` — Constructores de metadatos Next.js y esquemas JSON-LD.
- `lib/imageUtils.js` — Compresión WebP en navegador y subida a Firebase Storage.
- `components/common/InfoTooltip.jsx` — Botón de ayuda contextual en hover.

---

## 6. Regla para Futuras Ampliaciones

Antes de implementar cualquier requerimiento nuevo:
1. Verificar si los datos públicos pueden vivir dentro de `app_data/public` sin crear colecciones adicionales.
2. Reutilizar estrictamente las clases cromáticas (`emerald-*` / `amber-*`), bordes y tipografía `font-serif` existentes.
3. Si el dato impacta en SEO o comunicación comercial, exponerlo en la pestaña correspondiente de `/admin` acompañado de su `InfoTooltip` explicativo.
4. Ejecutar `npm run build` para validar que no existan errores de compilación ni de prerenderizado en Next.js.
