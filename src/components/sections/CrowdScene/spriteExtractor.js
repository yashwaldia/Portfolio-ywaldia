import * as THREE from 'three';

/**
 * Loads an image URL into an HTMLImageElement.
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Removes pure-white exterior background connected to the borders using BFS flood-fill,
 * while preserving opaque white interior fills (shirts, faces, sarees) inside closed ink lines.
 * Optionally normalizes to crisp monochrome editorial ink and tightly crops to feet-aligned bounds.
 */
function processSpriteCanvas(sourceCanvas, { desaturate = false, whiteThreshold = 230 } = {}) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // 1. BFS flood-fill from image borders to identify exterior background pixels
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBackgroundPixel = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // Near-white and low chroma
    return lum >= whiteThreshold && (max - min) < 28;
  };

  const enqueue = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    if (!isBackgroundPixel(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  // 2. Apply alpha removal + gentle 1px fringe softening + optional B&W ink normalization
  let minX = w;
  let maxX = 0;
  let minY = h;
  let maxY = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const p = idx * 4;

      if (visited[idx]) {
        data[p + 3] = 0;
        continue;
      }

      let r = data[p];
      let g = data[p + 1];
      let b = data[p + 2];
      let a = 255;

      // Soften near-white anti-aliased halo pixels directly touching transparent background
      const touchesBg =
        (x > 0 && visited[idx - 1]) ||
        (x < w - 1 && visited[idx + 1]) ||
        (y > 0 && visited[idx - w]) ||
        (y < h - 1 && visited[idx + w]);

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      if (touchesBg && lum > 175) {
        const t = Math.max(0, Math.min(1, (245 - lum) / 70));
        a = Math.round(t * 255);
      }

      if (desaturate) {
        // Crisp editorial ink curve: deepen blacks, keep interior whites bright
        let v = lum;
        if (v < 90) {
          v = v * 0.22;
        } else if (v > 205) {
          v = 252;
        } else {
          // Gentle S-curve contrast for clean pen strokes
          const norm = (v - 90) / 115;
          v = 20 + norm * norm * (3 - 2 * norm) * 232;
        }
        r = g = b = Math.round(v);
      } else {
        // Keep hero accent color (yellow sneakers) vivid while tightening monochrome lines
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const chroma = max - min;
        if (chroma < 26) {
          if (lum < 75) {
            r = g = b = Math.round(lum * 0.2);
          } else if (lum > 225) {
            r = g = b = 254;
          }
        }
      }

      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
      data[p + 3] = a;

      if (a > 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Guard against empty crop
  if (maxX <= minX || maxY <= minY) {
    return { canvas: sourceCanvas, aspect: w / h };
  }

  // 3. Tight bounding-box crop with small clean margin so feet align flush on ground (y = 0)
  const padX = 6;
  const padTop = 6;
  const padBottom = 2;
  const sx = Math.max(0, minX - padX);
  const sy = Math.max(0, minY - padTop);
  const sw = Math.min(w - sx, maxX - minX + 1 + padX * 2);
  const sh = Math.min(h - sy, maxY - minY + 1 + padTop + padBottom);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = sw;
  outCanvas.height = sh;
  const outCtx = outCanvas.getContext('2d');
  outCtx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

  return {
    canvas: outCanvas,
    aspect: sw / sh,
  };
}

function makeTexture(canvas, maxAnisotropy) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Extracts the center hero character texture in crisp monochrome editorial ink.
 */
export async function loadHeroSprite(src, maxAnisotropy = 4) {
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const { canvas: trimmed, aspect } = processSpriteCanvas(canvas, {
    desaturate: true,
    whiteThreshold: 232,
  });

  return {
    texture: makeTexture(trimmed, maxAnisotropy),
    aspect,
  };
}

/**
 * Extracts a color-preserving editorial ink sprite (e.g. Luna the orange indie cat)
 * with exterior white removed and interior white fur/paws kept opaque.
 */
export async function loadColorSprite(src, maxAnisotropy = 4) {
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  const { canvas: trimmed, aspect } = processSpriteCanvas(canvas, {
    desaturate: false,
    whiteThreshold: 232,
  });

  return {
    texture: makeTexture(trimmed, maxAnisotropy),
    aspect,
  };
}

/**
 * Slices a 2x2 grid sprite sheet into 4 individual monochrome editorial ink walker textures.
 */
export async function loadCrowdSheetSprites(src, maxAnisotropy = 4) {
  const img = await loadImage(src);
  const halfW = Math.floor(img.naturalWidth / 2);
  const halfH = Math.floor(img.naturalHeight / 2);

  const quadrants = [
    [0, 0],
    [halfW, 0],
    [0, halfH],
    [halfW, halfH],
  ];

  const sprites = [];
  for (const [qx, qy] of quadrants) {
    const cell = document.createElement('canvas');
    cell.width = halfW;
    cell.height = halfH;
    const ctx = cell.getContext('2d');
    ctx.drawImage(img, qx, qy, halfW, halfH, 0, 0, halfW, halfH);

    const { canvas: trimmed, aspect } = processSpriteCanvas(cell, {
      desaturate: true,
      whiteThreshold: 230,
    });

    sprites.push({
      texture: makeTexture(trimmed, maxAnisotropy),
      aspect,
    });
  }

  return sprites;
}
