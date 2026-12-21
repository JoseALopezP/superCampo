import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from '@/firebase/config';

/**
 * Comprime y redimensiona una imagen en el navegador a formato WebP
 * antes de subirla a Firebase Storage para minimizar consumo de cuota,
 * ancho de banda y mejorar tiempos de carga (Core Web Vitals / SEO).
 */
export async function compressImageToWebP(file, { maxWidth = 1280, quality = 0.82 } = {}) {
  if (typeof window === 'undefined' || !file || !file.type?.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const cleanName = file.name.replace(/\.[^.]+$/, '') + '.webp';
          const optimizedFile = new File([blob], cleanName, { type: 'image/webp' });
          resolve(optimizedFile.size < file.size ? optimizedFile : file);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Convierte un archivo comprimido en Data URL para modo local sin Firebase.
 */
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Sube una imagen optimizada a Firebase Storage o devuelve un Data URL compacto en modo local.
 */
export async function uploadOptimizedImage(file, folder = 'site', maxWidth = 1280) {
  const optimized = await compressImageToWebP(file, { maxWidth, quality: 0.82 });

  if (!isFirebaseConfigured) {
    return fileToDataUrl(optimized);
  }

  const safeName = optimized.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, optimized, {
    contentType: optimized.type || 'image/webp',
    cacheControl: 'public,max-age=31536000,immutable',
  });
  return getDownloadURL(storageRef);
}
