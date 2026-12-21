# Super Campo — Plataforma Institucional y Venta Online

Aplicación web oficial de **Super Campo** (Semillas Certificadas en Argentina), construida con **Next.js (App Router)**, **Tailwind CSS v4** y **Firebase** bajo una arquitectura consolidada de mínimo consumo y optimización SEO integral.

## Puesta en Marcha Local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar variables de entorno copiando `.env.example` a `.env.local` (ver detalle paso a paso en `FIREBASE_CONFIG.md`).
3. Iniciar servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Compilar para producción:
   ```bash
   npm run build
   npm run start
   ```

## Documentación del Proyecto

- `GUIA_DESARROLLO.md`: Estándares obligatorios de diseño, arquitectura de bajo consumo en Firebase, reglas de interfaz y SEO.
- `FIREBASE_CONFIG.md`: Creación del proyecto en Firebase, alta de usuario administrador y reglas de seguridad para Firestore y Storage.
- `README_ESTRUCTURA.md`: Descripción funcional de cada ruta y módulo de la aplicación.
