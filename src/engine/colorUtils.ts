export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 65, g: 196, b: 255 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslStr(h: number, s: number, l: number, a = 1): string {
  const hh = ((h % 360) + 360) % 360;
  const ss = Math.max(0, Math.min(100, s));
  const ll = Math.max(0, Math.min(100, l));
  return a < 1
    ? `hsla(${hh.toFixed(1)}, ${ss.toFixed(1)}%, ${ll.toFixed(1)}%, ${a})`
    : `hsl(${hh.toFixed(1)}, ${ss.toFixed(1)}%, ${ll.toFixed(1)}%)`;
}

export function computePalette(
  hex: string,
  brightnessPct: number,
  saturationPct: number,
  shadowPct: number,
  depthPct: number
) {
  const base = rgbToHsl(hexToRgb(hex));
  const bFactor = brightnessPct / 100;
  const sFactor = saturationPct / 100;
  const shadowStrength = (shadowPct / 100) * (0.35 + (depthPct / 100) * 0.65);

  const s = Math.min(100, base.s * sFactor);
  const l = Math.max(12, Math.min(92, base.l * bFactor));

  const highlight = hslStr(base.h - 4, Math.max(0, s * 0.85), Math.min(97, l + 18 + depthPct * 0.1));
  const mid = hslStr(base.h, s, l);
  const deep = hslStr(
    base.h + 8,
    Math.min(100, s * 1.12),
    Math.max(8, l - 22 * shadowStrength)
  );
  const rim = hslStr(base.h - 10, Math.min(100, s * 0.9), Math.min(96, l + 28));
  const fuzz = hslStr(base.h, Math.min(100, s * 0.95), Math.min(92, l + 8), 0.35);

  return { highlight, mid, deep, rim, fuzz, baseHsl: { h: base.h, s, l } };
}
