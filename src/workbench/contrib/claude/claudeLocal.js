/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// What the Claude plugin makes on this computer when Claude asks for photos: the reduced copy of a photo
// (what Claude gets instead of the original), how sharp a photo is (measured here, free: for choosing the
// best of a session) and the contact sheet of a session (one picture for many photos: Claude looks at a whole
// session at once). Kept in memory only.
import { adjustOf } from '../../services/library/browser/libraryService.js';

/** The longer side of the reduced copy. */
export const REDUCED = 1024;

const toBlob = (c, quality) => new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', quality));

const loadImage = (src) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('cannot load'));
  img.src = src;
});

/**
 * The reduced copy of a photo, as it is seen (adjusted, cropped): at most REDUCED pixels on its longer side, a
 * JPEG. The full picture when it can be read, else the thumbnail. @returns {Promise<{ blob, url, width, height }|null>}
 */
export async function reducedCopy({ thumbs, adjust }, it) {
  const big = adjust?.pictureUrlOf?.(it) || null;
  const aj = adjustOf(it);
  try {
    let blob;
    if (big && aj) blob = await adjust.blob(big, { ...aj, raw: 0 }, { max: REDUCED, quality: 0.8 });
    else {
      const bmp = big ? await adjust.image(big, REDUCED) : null;
      const src = bmp || await loadImage(thumbs.thumbUrl(it));
      const w = src.width; const h = src.height;
      const k = Math.min(1, REDUCED / Math.max(w, h));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src, 0, 0, c.width, c.height);
      blob = await toBlob(c, 0.8);
    }
    const img = await loadImage(URL.createObjectURL(blob));
    return { blob, url: img.src, width: img.naturalWidth, height: img.naturalHeight };
  } catch (err) {
    console.warn('[claude] reduced copy', it.name, err?.message || err);
    return null;
  }
}

/**
 * How sharp a photo is, from 0 to 100: the variance of the Laplacian of its thumbnail in grey (the more fine
 * detail, the higher). Measured on this computer; only to compare photos of the same session.
 */
export async function sharpness({ thumbs }, it) {
  const url = thumbs.thumbUrl(it);
  if (!url) return null;
  try {
    const img = await loadImage(url);
    const S = 256;
    const k = Math.min(1, S / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(3, Math.round(img.naturalWidth * k)); const h = Math.max(3, Math.round(img.naturalHeight * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    const g = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
    let sum = 0; let sum2 = 0; let n = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        const v = g[i - w] + g[i + w] + g[i - 1] + g[i + 1] - 4 * g[i];
        sum += v; sum2 += v * v; n++;
      }
    }
    const mean = sum / n;
    const variance = sum2 / n - mean * mean;
    return Math.max(0, Math.min(100, Math.round((100 * Math.log10(1 + variance)) / Math.log10(1 + 3000))));
  } catch { return null; }
}

/**
 * A contact sheet: the photos of a session side by side in one picture, numbered — what Claude would look at
 * to compare them. @returns {Promise<{ url, width, height }|null>}
 */
export async function contactSheet({ thumbs }, items, { cell = 240, gap = 6 } = {}) {
  const list = items.slice(0, 16);
  if (!list.length) return null;
  const cols = Math.min(4, Math.ceil(Math.sqrt(list.length)));
  const rows = Math.ceil(list.length / cols);
  const c = document.createElement('canvas');
  c.width = cols * cell + (cols + 1) * gap; c.height = rows * cell + (rows + 1) * gap;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#161214';
  ctx.fillRect(0, 0, c.width, c.height);
  await Promise.all(list.map(async (it, i) => {
    const x = gap + (i % cols) * (cell + gap); const y = gap + Math.floor(i / cols) * (cell + gap);
    const url = thumbs.thumbUrl(it);
    if (url) {
      try {
        const img = await loadImage(url);
        const k = Math.min(cell / img.naturalWidth, cell / img.naturalHeight);
        const w = img.naturalWidth * k; const h = img.naturalHeight * k;
        ctx.drawImage(img, x + (cell - w) / 2, y + (cell - h) / 2, w, h);
      } catch { /* left empty */ }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x + 6, y + 6, 26, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 19, y + 22);
  }));
  const blob = await toBlob(c, 0.85);
  return { blob, url: URL.createObjectURL(blob), width: c.width, height: c.height, size: blob.size };
}

/** A blob as base64 (for the connector: pictures go as base64 JPEG). */
export function base64Of(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
