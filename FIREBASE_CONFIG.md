# Configuración de Firebase — Super Campo

Esta guía detalla cómo conectar el proyecto con Firebase utilizando la arquitectura consolidada de **ultra bajo consumo** (3 documentos totales en Firestore + compresión WebP en Storage + autenticación Email/Contraseña para `/admin`).

---

## 1. Crear Proyecto y Servicios en Firebase Console

1. Ingresá a [Firebase Console](https://console.firebase.google.com/) y creá un proyecto nuevo (ej. `super-campo-prod`).
2. **Authentication**:
   - Ir a **Build > Authentication > Comenzar**.
   - En la pestaña **Sign-in method**, habilitar **Correo electrónico/contraseña** (y opcionalmente **Vínculo del correo electrónico / acceso sin contraseña**, ya soportado de forma nativa en `/admin`).
   - En la pestaña **Users**, hacer clic en **Agregar usuario** y crear la cuenta del administrador.
   - **Paso clave de seguridad (especialmente con Vínculo al correo activado)**: ir a **Authentication > Configuración (Settings) > Acciones del usuario** y **desmarcar** *"Habilitar la opción de crear (registrarse)"*, de modo que solo los correos dados de alta manualmente en *Users* puedan iniciar sesión.
   - En **Authentication > Configuración (Settings) > Dominios autorizados**, agregar el dominio de Vercel y el dominio propio definitivo.
3. **Firestore Database**:
   - Ir a **Build > Firestore Database > Crear base de datos**.
   - Elegir ubicación `southamerica-east1` (São Paulo, menor latencia para Argentina) en modo producción.
4. **Storage**:
   - Ir a **Build > Storage > Comenzar** para habilitar la subida de fotografías optimizadas en formato WebP.

---

## 2. Configurar Variables de Entorno

1. En **Configuración del proyecto > Tus aplicaciones**, registrar una aplicación Web (`</>`) y copiar las credenciales.
2. Crear un archivo `.env.local` en la raíz del proyecto (usando `.env.example` como plantilla):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=tu_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=1234567890
NEXT_PUBLIC_FIREBASE_APP_ID=1:1234567890:web:abcdef123456
NEXT_PUBLIC_SITE_URL=https://tudominio.com.ar

# Opcional: Servidor SMTP únicamente si se desea activar avisos por correo desde /admin
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

---

## 3. Estructura Consolidada de Firestore (Bajo Consumo)

El sistema utiliza únicamente la colección `app_data` con **3 documentos**:

| Documento | Lectura pública | Escritura pública | Contenido |
| :--- | :--- | :--- | :--- |
| `app_data/public` | Sí (cacheada en SSR y sesión) | Solo descuento controlado de `shop.products` en compra | Todo el contenido de portada, carrusel, SEO, medios de contacto y catálogo de productos |
| `app_data/orders` | **No** (solo Admin autenticado) | Solo anexar nuevo pedido (`arrayUnion`) | Historial consolidado de pedidos online |
| `app_data/inquiries` | **No** (solo Admin autenticado) | Solo anexar nueva consulta (`arrayUnion`) | Consultas del formulario de contacto con medio preferido |

---

## 4. Reglas de Seguridad de Firestore (Producción)

En **Firestore Database > Reglas**, pegar y publicar:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // 1. Documento único del sitio público y catálogo
    match /app_data/public {
      allow read: if true;
      allow write: if request.auth != null;

      // Permitir descuento de stock únicamente sobre shop.products durante una compra
      allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly(['shop', 'updatedAt'])
        && request.resource.data.shop.diff(resource.data.shop).affectedKeys().hasOnly(['products']);
    }

    // 2. Documento consolidado de pedidos (privado para lectura, append-only para compradores)
    match /app_data/orders {
      allow read, delete: if request.auth != null;
      allow create: if request.auth != null
        || (request.resource.data.keys().hasOnly(['items', 'updatedAt'])
            && request.resource.data.items.size() == 1);
      allow update: if request.auth != null
        || (request.resource.data.diff(resource.data).affectedKeys().hasOnly(['items', 'updatedAt'])
            && request.resource.data.items.size() == resource.data.items.size() + 1
            && request.resource.data.items.hasAll(resource.data.items));
    }

    // 3. Documento consolidado de consultas (privado para lectura, append-only para visitantes)
    match /app_data/inquiries {
      allow read, delete: if request.auth != null;
      allow create: if request.auth != null
        || (request.resource.data.keys().hasOnly(['items', 'updatedAt'])
            && request.resource.data.items.size() == 1);
      allow update: if request.auth != null
        || (request.resource.data.diff(resource.data).affectedKeys().hasOnly(['items', 'updatedAt'])
            && request.resource.data.items.size() == resource.data.items.size() + 1
            && request.resource.data.items.hasAll(resource.data.items));
    }
  }
}
```

---

## 5. Reglas de Seguridad de Firebase Storage

En **Storage > Reglas**, pegar y publicar:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{folder}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.resource.size < 5 * 1024 * 1024
                   && request.resource.contentType.matches('image/.*');
    }
  }
}
```

---

## 6. Acceso al Panel de Administración

- Ingresar directamente a `https://tu-dominio.com/admin` (no existe ningún botón visible en la web pública).
- Iniciar sesión con el correo y contraseña dados de alta en **Firebase Authentication**.
- Al guardar por primera vez en cualquiera de las pestañas, se inicializará automáticamente el documento `app_data/public` en Firestore.
