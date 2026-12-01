const paletteCache = new Map();

function hslToRgbTuple(h, s, l) {
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      let v = t;
      if (v < 0) v += 1;
      if (v > 1) v -= 1;
      if (v < 1 / 6) return p + (q - p) * 6 * v;
      if (v < 1 / 2) return q;
      if (v < 2 / 3) return p + (q - p) * (2 / 3 - v) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return `${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}`;
}

function rgbToHsl(r, g, b) {
  const rf = r / 255;
  const gf = g / 255;
  const bf = b / 255;
  const max = Math.max(rf, gf, bf);
  const min = Math.min(rf, gf, bf);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rf) h = (gf - bf) / d + (gf < bf ? 6 : 0);
    else if (max === gf) h = (bf - rf) / d + 2;
    else h = (rf - gf) / d + 4;
    h /= 6;
  }
  return { h, s, l };
}

function fallbackHarmony(seed) {
  let hash = 0;
  const str = String(seed || 'dropify-studio');
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const baseHue = Math.abs(hash % 360) / 360;
  return {
    primary: hslToRgbTuple(baseHue, 0.72, 0.56),
    secondary: hslToRgbTuple((baseHue + 0.14) % 1.0, 0.65, 0.48)
  };
}

export async function extractAmbientHarmony(imageUrl, seed = '') {
  const cacheKey = imageUrl || seed;
  if (cacheKey && paletteCache.has(cacheKey)) {
    return paletteCache.get(cacheKey);
  }

  const fb = fallbackHarmony(seed || imageUrl);
  if (!imageUrl || typeof window === 'undefined') {
    return fb;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    const finish = (res) => {
      if (cacheKey) {
        if (paletteCache.size >= 64) {
          const oldest = paletteCache.keys().next().value;
          if (oldest !== undefined) paletteCache.delete(oldest);
        }
        paletteCache.set(cacheKey, res);
      }
      resolve(res);
    };

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return finish(fb);
        const size = 48;
        canvas.width = size;
        canvas.height = size;
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        let bestPrimary = null;
        let bestPrimaryScore = -1;
        let bestSecondary = null;
        let bestSecondaryScore = -1;

        for (let i = 0; i < data.length; i += 16) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          if (data[i + 3] < 128) continue;
          const { s, l } = rgbToHsl(r, g, b);
          if (l < 0.14 || l > 0.88) continue;

          const vibrantScore = s * 2.2 + (1 - Math.abs(l - 0.52));
          if (vibrantScore > bestPrimaryScore) {
            bestPrimaryScore = vibrantScore;
            bestPrimary = `${r}, ${g}, ${b}`;
          }
          const secondaryScore = s * 1.3 + l * 0.6;
          if (secondaryScore > bestSecondaryScore && `${r}, ${g}, ${b}` !== bestPrimary) {
            bestSecondaryScore = secondaryScore;
            bestSecondary = `${r}, ${g}, ${b}`;
          }
        }

        finish({
          primary: bestPrimary || fb.primary,
          secondary: bestSecondary || bestPrimary || fb.secondary
        });
      } catch (_) {
        finish(fb);
      }
    };

    img.onerror = () => finish(fb);
    img.src = imageUrl;
  });
}
