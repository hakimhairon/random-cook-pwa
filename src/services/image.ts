import type { ImageAsset } from '@domain/dish/dish.entity';
import type { IdGenerator, Clock } from '@domain/shared/ports';

export const MAX_LONG_EDGE = 1600;
export const TARGET_MAX_BYTES = 500 * 1024;
export const HARD_MAX_BYTES = 2 * 1024 * 1024;
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

export interface ProcessedImage {
  asset: ImageAsset;
  previewUrl: string;
}

/**
 * Decode a user image, normalize orientation/size, and re-encode to WebP.
 * Strips metadata by re-drawing through a canvas. Feature-detected; throws on
 * unsupported environments so callers can offer text-only save.
 */
export async function processImageFile(
  file: File,
  deps: { ids: IdGenerator; clock: Clock },
): Promise<ProcessedImage> {
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
    throw new Error('Image processing is not supported in this environment.');
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_LONG_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let quality = 0.85;
  let blob = await canvasToBlob(canvas, 'image/webp', quality);
  while (blob.size > TARGET_MAX_BYTES && quality > 0.4) {
    quality -= 0.15;
    blob = await canvasToBlob(canvas, 'image/webp', quality);
  }
  if (blob.size > HARD_MAX_BYTES) {
    throw new Error('Image is too large even after compression.');
  }

  const asset: ImageAsset = {
    id: deps.ids.create(),
    blob,
    mimeType: blob.type || 'image/webp',
    width,
    height,
    byteSize: blob.size,
    createdAt: deps.clock.nowIso(),
  };
  return { asset, previewUrl: URL.createObjectURL(blob) };
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode image.'))),
      type,
      quality,
    );
  });
}
