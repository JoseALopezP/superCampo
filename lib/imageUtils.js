import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from '@/firebase/config';

export const MAX_RAW_UPLOAD_MB = 15;

export const IMAGE_PRESETS = {
  icon: {
    width: 128,
    height: 128,
    mode: 'contain',
    quality: 0.9,
    maxBytes: 40 * 1024,
    label: '128 × 128 px',
  },
  hero: {
    width: 1600,
    height: 900,
    mode: 'cover',
    quality: 0.82,
    maxBytes: 320 * 1024,
    label: '1600 × 900 px',
  },
  card: {
    width: 800,
    height: 600,
    mode: 'cover',
    quality: 0.82,
    maxBytes: 180 * 1024,
    label: '800 × 600 px',
  },
  about: {
    width: 1000,
    height: 800,
    mode: 'cover',
    quality: 0.82,
    maxBytes: 220 * 1024,
    label: '1000 × 800 px',
  },
  og: {
    width: 1200,
    height: 630,
    mode: 'cover',
    quality: 0.84,
    maxBytes: 240 * 1024,
    label: '1200 × 630 px',
  },
};

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Valida peso y formato del archivo seleccionado y lo convierte automáticamente
 * a las dimensiones exactas del bloque correspondiente en formato WebP liviano.
 */
export async function convertImageToPreset(file, presetKey = 'card') {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('El archivo seleccionado debe ser una imagen válida.');
  }

  if (file.size > MAX_RAW_UPLOAD_MB * 1024 * 1024) {
    throw new Error(
      `La imagen supera el límite máximo de lectura (${MAX_RAW_UPLOAD_MB} MB). Seleccioná un archivo más liviano.`
    );
  }

  if (typeof window === 'undefined') {
    return file;
  }

  const preset = IMAGE_PRESETS[presetKey] || IMAGE_PRESETS.card;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl);
      try {
        const targetW = preset.width;
        const targetH = preset.height;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.clearRect(0, 0, targetW, targetH);

        if (preset.mode === 'contain') {
          const scale = Math.min(targetW / img.width, targetH / img.height);
          const drawW = Math.round(img.width * scale);
          const drawH = Math.round(img.height * scale);
          const dx = Math.round((targetW - drawW) / 2);
          const dy = Math.round((targetH - drawH) / 2);
          ctx.drawImage(img, dx, dy, drawW, drawH);
        } else {
          // Modo cover centrado: recorta proporcionalmente sin deformar la imagen
          const scale = Math.max(targetW / img.width, targetH / img.height);
          const sw = Math.round(targetW / scale);
          const sh = Math.round(targetH / scale);
          const sx = Math.round((img.width - sw) / 2);
          const sy = Math.round((img.height - sh) / 2);
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        }

        let currentQuality = preset.quality;
        let blob = await canvasToBlob(canvas, 'image/webp', currentQuality);

        while (blob && blob.size > preset.maxBytes && currentQuality > 0.45) {
          currentQuality -= 0.12;
          blob = await canvasToBlob(canvas, 'image/webp', currentQuality);
        }

        if (!blob) {
          resolve(file);
          return;
        }

        const cleanName = file.name.replace(/\.[^.]+$/, '') + `_${targetW}x${targetH}.webp`;
        resolve(new File([blob], cleanName, { type: 'image/webp' }));
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo procesar el archivo de imagen seleccionado.'));
    };

    img.src = objectUrl;
  });
}

/**
 * Redimensiona la imagen según su ubicación (presetKey) y la sube a Firebase Storage.
 * Para el ícono de pestaña/marca (128x128, ~4 KB), si Storage no está activo guarda el WebP compacto directo.
 */
export async function uploadOptimizedImage(file, folder = 'site', presetKey = 'card') {
  const resolvedPreset =
    typeof presetKey === 'string' && IMAGE_PRESETS[presetKey]
      ? presetKey
      : folder === 'seo'
      ? 'og'
      : 'card';

  const optimized = await convertImageToPreset(file, resolvedPreset);

  if (!isFirebaseConfigured) {
    return fileToDataUrl(optimized);
  }

  try {
    const safeName = optimized.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
    await uploadBytes(storageRef, optimized, {
      contentType: optimized.type || 'image/webp',
      cacheControl: 'public,max-age=31536000,immutable',
    });
    return await getDownloadURL(storageRef);
  } catch (err) {
    // Si el ícono es pequeño (<= 45 KB) y Storage aún no fue habilitado en Firebase, usar DataURL WebP
    if (resolvedPreset === 'icon' || optimized.size <= 45 * 1024) {
      return fileToDataUrl(optimized);
    }
    throw err;
  }
}
