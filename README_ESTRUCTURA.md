# Estructura Funcional del Proyecto — Super Campo

## Rutas de la Aplicación

### 1. Portada Institucional (`/`)
- **Hero principal**: Imagen panorámica optimizada, titular H1, subtítulo y propuesta de valor editables.
- **Carrusel y Muestras (`#productos`)**: Lista dinámica de cultivos destacados; permite agregar, reordenar o quitar muestras desde administración y enlaza directamente con filtros de la tienda online.
- **Sobre Nosotros (`#nosotros`)**: Reseña histórica, imagen institucional, insignia de trayectoria y pilares de la empresa.
- **Cobertura Nacional (`#cobertura`)**: Modalidades logísticas y grilla editable de provincias y porcentajes de cobertura.
- **Contacto (`#contacto`)**: Datos comerciales y formulario de consulta con desplegable dinámico de **medios de contacto preferidos** definidos por el administrador.

### 2. Tienda Online (`/ventas`)
- Buscador instantáneo por variedad, cultivo o ficha técnica.
- Filtros rápidos por cultivo, disponibilidad de stock y ordenamiento por destacados o precio.
- Selector ágil con ingreso numérico directo de cantidad para compras por volumen.
- Barra inferior flotante con **Compra Rápida** mediante panel lateral sin abandonar el catálogo.

### 3. Carrito y Confirmación (`/carrito`)
- Revisión detallada de cantidades con límite automático según stock real.
- Formulario de despacho que registra el pedido en Firebase, descuenta el stock de manera atómica y abre WhatsApp con el resumen completo listo para enviar al área comercial.

### 4. Panel de Administración Oculto (`/admin`)
- Sin enlaces visibles en el sitio público y excluido de motores de búsqueda (`noindex` + `robots.txt`).
- Protegido mediante **Firebase Authentication (Email y Contraseña)**.
- Incluye botones de ayuda contextual (`on hover`) en cada sección explicando su funcionamiento:
  - **Catálogo y Stock**: Alta, edición rápida en tabla, precios, stock, visibilidad e imágenes WebP.
  - **Portada y Carrusel**: Edición de textos, fotografías, muestras del carrusel y provincias de cobertura.
  - **Contacto y Marca**: Gestión de medios de contacto admitidos para el desplegable público, WhatsApp de ventas, teléfonos, horarios y redes.
  - **SEO y Google**: Títulos, meta descripciones, palabras clave, URL canónica, tarjeta OpenGraph para WhatsApp, Schema.org local y vista previa en tiempo real.
  - **Pedidos y Consultas**: Bandeja comercial unificada con estados de seguimiento y contacto en un clic.
