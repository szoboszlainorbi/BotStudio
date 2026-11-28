import type { BotShading, BotType } from '../types/bot';

/**
 * Draws a rounded polygon path centered at (0, 0) with radius `r`.
 */
function drawRoundedPolygon(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  cornerRadius: number
) {
  const len = points.length;
  ctx.beginPath();
  for (let i = 0; i < len; i++) {
    const prev = points[(i - 1 + len) % len];
    const curr = points[i];
    const next = points[(i + 1) % len];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];

    const d1 = Math.hypot(v1x, v1y) || 1;
    const d2 = Math.hypot(v2x, v2y) || 1;
    const r = Math.min(cornerRadius, d1 * 0.45, d2 * 0.45);

    const p1x = curr[0] + (v1x / d1) * r;
    const p1y = curr[1] + (v1y / d1) * r;
    const p2x = curr[0] + (v2x / d2) * r;
    const p2y = curr[1] + (v2y / d2) * r;

    if (i === 0) {
      ctx.moveTo(p1x, p1y);
    } else {
      ctx.lineTo(p1x, p1y);
    }
    ctx.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  ctx.closePath();
}

/**
 * Draws a scalloped/lobed flower or clover silhouette centered at (0, 0).
 */
function drawLobedShape(
  ctx: CanvasRenderingContext2D,
  lobes: number,
  outerR: number,
  innerR: number,
  rotationOffset = 0
) {
  ctx.beginPath();
  const steps = lobes * 24;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const wave = Math.cos(lobes * (t + rotationOffset));
    const r = innerR + (outerR - innerR) * (0.5 + 0.5 * wave);
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Traces the main body path for any of the 18 BotType silhouettes.
 * Centered around (0, 0) with nominal radius `r` (~0.36 * canvasSize).
 */
export function traceBotBody(
  ctx: CanvasRenderingContext2D,
  type: BotType,
  r: number,
  time: number
) {
  switch (type) {
    case 'clover': {
      drawLobedShape(ctx, 4, r * 1.04, r * 0.72, Math.PI / 4);
      break;
    }
    case 'flower': {
      drawLobedShape(ctx, 5, r * 1.06, r * 0.75, -Math.PI / 10);
      break;
    }
    case 'star': {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? r * 1.08 : r * 0.64;
        pts.push([Math.cos(angle) * rad, Math.sin(angle) * rad]);
      }
      drawRoundedPolygon(ctx, pts, r * 0.2);
      break;
    }
    case 'ghost': {
      ctx.beginPath();
      ctx.arc(0, -r * 0.08, r * 0.86, Math.PI, 0, false);
      const rightX = r * 0.86;
      const bottomY = r * 0.88;
      ctx.lineTo(rightX, bottomY * 0.82);
      // 3 rounded scallops along the bottom
      ctx.quadraticCurveTo(r * 0.58, bottomY * 1.06, r * 0.3, bottomY * 0.84);
      ctx.quadraticCurveTo(0, bottomY * 1.08, -r * 0.3, bottomY * 0.84);
      ctx.quadraticCurveTo(-r * 0.58, bottomY * 1.06, -rightX, bottomY * 0.82);
      ctx.closePath();
      break;
    }
    case 'mech': {
      // Single continuous rounded head + side ear pods (no internal seams)
      const w = r * 0.88;
      const h = r * 0.74;
      const c = r * 0.3;
      const podW = r * 0.16;
      const podY = r * 0.24;
      ctx.beginPath();
      ctx.moveTo(-w + c, -h);
      ctx.lineTo(w - c, -h);
      ctx.quadraticCurveTo(w, -h, w, -h + c);
      ctx.lineTo(w, -podY);
      ctx.quadraticCurveTo(w + podW, -podY, w + podW, -podY + r * 0.12);
      ctx.lineTo(w + podW, podY - r * 0.12);
      ctx.quadraticCurveTo(w + podW, podY, w, podY);
      ctx.lineTo(w, h - c);
      ctx.quadraticCurveTo(w, h, w - c, h);
      ctx.lineTo(-w + c, h);
      ctx.quadraticCurveTo(-w, h, -w, h - c);
      ctx.lineTo(-w, podY);
      ctx.quadraticCurveTo(-w - podW, podY, -w - podW, podY - r * 0.12);
      ctx.lineTo(-w - podW, -podY + r * 0.12);
      ctx.quadraticCurveTo(-w - podW, -podY, -w, -podY);
      ctx.lineTo(-w, -h + c);
      ctx.quadraticCurveTo(-w, -h, -w + c, -h);
      ctx.closePath();
      break;
    }
    case 'circle': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
      break;
    }
    case 'hexagon': {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        pts.push([Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02]);
      }
      drawRoundedPolygon(ctx, pts, r * 0.28);
      break;
    }
    case 'square': {
      ctx.beginPath();
      ctx.roundRect(-r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.44);
      break;
    }
    case 'triangle': {
      const pts: Array<[number, number]> = [
        [0, -r * 1.02],
        [r * 1.02, r * 0.82],
        [-r * 1.02, r * 0.82],
      ];
      drawRoundedPolygon(ctx, pts, r * 0.34);
      break;
    }
    case 'blob': {
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const wobble =
          1 +
          0.08 * Math.sin(a * 3 + time * 1.6) +
          0.06 * Math.cos(a * 2 - time * 1.1);
        const rad = r * 0.94 * wobble;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      break;
    }
    case 'drop': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.02);
      ctx.bezierCurveTo(r * 1.18, r * 0.05, r * 1.05, r * 0.96, 0, r * 0.96);
      ctx.bezierCurveTo(-r * 1.05, r * 0.96, -r * 1.18, r * 0.05, 0, -r * 1.02);
      ctx.closePath();
      break;
    }
    case 'droid': {
      ctx.beginPath();
      ctx.roundRect(-r * 0.88, -r * 0.94, r * 1.76, r * 1.82, [
        r * 0.88,
        r * 0.88,
        r * 0.38,
        r * 0.38,
      ]);
      break;
    }
    case 'alien': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.bezierCurveTo(r * 1.05, -r * 0.9, r * 1.12, r * 0.05, r * 0.68, r * 0.68);
      ctx.bezierCurveTo(r * 0.38, r * 0.98, -r * 0.38, r * 0.98, -r * 0.68, r * 0.68);
      ctx.bezierCurveTo(-r * 1.12, r * 0.05, -r * 1.05, -r * 0.9, 0, -r * 0.92);
      ctx.closePath();
      break;
    }
    case 'cat': {
      ctx.beginPath();
      // Left ear -> top -> right ear -> cheek -> chin -> cheek
      ctx.moveTo(-r * 0.78, -r * 0.28);
      ctx.quadraticCurveTo(-r * 0.88, -r * 0.96, -r * 0.68, -r * 0.96);
      ctx.quadraticCurveTo(-r * 0.42, -r * 0.94, -r * 0.24, -r * 0.74);
      ctx.quadraticCurveTo(0, -r * 0.8, r * 0.24, -r * 0.74);
      ctx.quadraticCurveTo(r * 0.42, -r * 0.94, r * 0.68, -r * 0.96);
      ctx.quadraticCurveTo(r * 0.88, -r * 0.96, r * 0.78, -r * 0.28);
      ctx.bezierCurveTo(r * 1.02, r * 0.12, r * 0.88, r * 0.86, 0, r * 0.86);
      ctx.bezierCurveTo(-r * 0.88, r * 0.86, -r * 1.02, r * 0.12, -r * 0.78, -r * 0.28);
      ctx.closePath();
      break;
    }
    case 'cloud': {
      // Single continuous fluffy cloud contour
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, r * 0.58);
      ctx.bezierCurveTo(-r * 1.12, r * 0.58, -r * 1.14, -r * 0.16, -r * 0.64, -r * 0.24);
      ctx.bezierCurveTo(-r * 0.68, -r * 0.86, r * 0.04, -r * 0.96, r * 0.22, -r * 0.48);
      ctx.bezierCurveTo(r * 0.66, -r * 0.66, r * 1.04, -r * 0.16, r * 0.82, r * 0.14);
      ctx.bezierCurveTo(r * 1.06, r * 0.32, r * 0.92, r * 0.58, r * 0.58, r * 0.58);
      ctx.closePath();
      break;
    }
    case 'pill': {
      ctx.beginPath();
      ctx.roundRect(-r * 0.72, -r * 1.02, r * 1.44, r * 2.04, r * 0.72);
      break;
    }
    case 'pebble': {
      ctx.beginPath();
      ctx.ellipse(0, r * 0.06, r * 1.04, r * 0.8, -0.08, 0, Math.PI * 2);
      break;
    }
    case 'puddle': {
      ctx.beginPath();
      ctx.moveTo(-r * 1.08, r * 0.35);
      ctx.bezierCurveTo(-r * 1.12, -r * 0.45, -r * 0.42, -r * 0.72, 0, -r * 0.68);
      ctx.bezierCurveTo(r * 0.48, -r * 0.72, r * 1.12, -r * 0.4, r * 1.08, r * 0.35);
      ctx.bezierCurveTo(r * 1.05, r * 0.78, r * 0.45, r * 0.78, 0, r * 0.76);
      ctx.bezierCurveTo(-r * 0.5, r * 0.78, -r * 1.04, r * 0.78, -r * 1.08, r * 0.35);
      ctx.closePath();
      break;
    }
    case 'fox': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, -r * 0.22);
      ctx.quadraticCurveTo(-r * 0.94, -r * 0.98, -r * 0.72, -r * 0.98);
      ctx.quadraticCurveTo(-r * 0.4, -r * 0.96, -r * 0.22, -r * 0.7);
      ctx.quadraticCurveTo(0, -r * 0.75, r * 0.22, -r * 0.7);
      ctx.quadraticCurveTo(r * 0.4, -r * 0.96, r * 0.72, -r * 0.98);
      ctx.quadraticCurveTo(r * 0.94, -r * 0.98, r * 0.82, -r * 0.22);
      // Cheek tufts -> pointed chin
      ctx.quadraticCurveTo(r * 1.08, r * 0.14, r * 0.76, r * 0.42);
      ctx.quadraticCurveTo(r * 0.38, r * 0.84, 0, r * 0.88);
      ctx.quadraticCurveTo(-r * 0.38, r * 0.84, -r * 0.76, r * 0.42);
      ctx.quadraticCurveTo(-r * 1.08, r * 0.14, -r * 0.82, -r * 0.22);
      ctx.closePath();
      break;
    }
    case 'bear': {
      // Single continuous bear head + round ears contour
      ctx.beginPath();
      ctx.moveTo(-r * 0.34, -r * 0.68);
      ctx.quadraticCurveTo(0, -r * 0.78, r * 0.34, -r * 0.68);
      // Right ear
      ctx.bezierCurveTo(r * 0.52, -r * 1.04, r * 1.04, -r * 0.74, r * 0.82, -r * 0.32);
      // Right cheek -> chin -> left cheek
      ctx.bezierCurveTo(r * 0.98, r * 0.22, r * 0.66, r * 0.88, 0, r * 0.88);
      ctx.bezierCurveTo(-r * 0.66, r * 0.88, -r * 0.98, r * 0.22, -r * 0.82, -r * 0.32);
      // Left ear
      ctx.bezierCurveTo(-r * 1.04, -r * 0.74, -r * 0.52, -r * 1.04, -r * 0.34, -r * 0.68);
      ctx.closePath();
      break;
    }
    case 'bunny': {
      // Single continuous bunny head + tall ears contour
      ctx.beginPath();
      ctx.moveTo(-r * 0.14, -r * 0.42);
      ctx.quadraticCurveTo(0, -r * 0.46, r * 0.14, -r * 0.42);
      // Right ear
      ctx.bezierCurveTo(r * 0.26, -r * 1.24, r * 0.72, -r * 1.18, r * 0.58, -r * 0.24);
      // Right cheek -> chin -> left cheek
      ctx.bezierCurveTo(r * 0.98, r * 0.08, r * 0.86, r * 0.9, 0, r * 0.9);
      ctx.bezierCurveTo(-r * 0.86, r * 0.9, -r * 0.98, r * 0.08, -r * 0.58, -r * 0.24);
      // Left ear
      ctx.bezierCurveTo(-r * 0.72, -r * 1.18, -r * 0.26, -r * 1.24, -r * 0.14, -r * 0.42);
      ctx.closePath();
      break;
    }
    case 'octopus': {
      // Smooth domed head with 4 evenly-spaced rounded tentacles (no center pinch)
      ctx.beginPath();
      ctx.arc(0, -r * 0.16, r * 0.84, Math.PI, 0, false);
      ctx.lineTo(r * 0.84, r * 0.42);
      // Tentacle 4 (far right)
      ctx.bezierCurveTo(r * 0.94, r * 0.94, r * 0.56, r * 0.98, r * 0.46, r * 0.62);
      ctx.quadraticCurveTo(r * 0.42, r * 0.52, r * 0.36, r * 0.62);
      // Tentacle 3 (mid right)
      ctx.bezierCurveTo(r * 0.28, r * 0.98, r * 0.08, r * 0.98, r * 0.02, r * 0.62);
      ctx.quadraticCurveTo(0, r * 0.52, -r * 0.02, r * 0.62);
      // Tentacle 2 (mid left)
      ctx.bezierCurveTo(-r * 0.08, r * 0.98, -r * 0.28, r * 0.98, -r * 0.36, r * 0.62);
      ctx.quadraticCurveTo(-r * 0.42, r * 0.52, -r * 0.46, r * 0.62);
      // Tentacle 1 (far left)
      ctx.bezierCurveTo(-r * 0.56, r * 0.98, -r * 0.94, r * 0.94, -r * 0.84, r * 0.42);
      ctx.closePath();
      break;
    }
    case 'diamond': {
      const pts: Array<[number, number]> = [
        [0, -r * 1.06],
        [r * 1.02, 0],
        [0, r * 1.06],
        [-r * 1.02, 0],
      ];
      drawRoundedPolygon(ctx, pts, r * 0.28);
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.92);
      ctx.bezierCurveTo(-r * 1.15, r * 0.36, -r * 1.12, -r * 0.72, -r * 0.48, -r * 0.76);
      ctx.bezierCurveTo(-r * 0.16, -r * 0.78, 0, -r * 0.48, 0, -r * 0.42);
      ctx.bezierCurveTo(0, -r * 0.48, r * 0.16, -r * 0.78, r * 0.48, -r * 0.76);
      ctx.bezierCurveTo(r * 1.12, -r * 0.72, r * 1.15, r * 0.36, 0, r * 0.92);
      ctx.closePath();
      break;
    }
    case 'owl': {
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, -r * 0.36);
      ctx.quadraticCurveTo(-r * 0.92, -r * 0.96, -r * 0.62, -r * 0.88);
      ctx.quadraticCurveTo(-r * 0.3, -r * 0.72, 0, -r * 0.74);
      ctx.quadraticCurveTo(r * 0.3, -r * 0.72, r * 0.62, -r * 0.88);
      ctx.quadraticCurveTo(r * 0.92, -r * 0.96, r * 0.78, -r * 0.36);
      ctx.bezierCurveTo(r * 1.04, r * 0.12, r * 0.88, r * 0.88, 0, r * 0.88);
      ctx.bezierCurveTo(-r * 0.88, r * 0.88, -r * 1.04, r * 0.12, -r * 0.78, -r * 0.36);
      ctx.closePath();
      break;
    }
    case 'frog': {
      // Single continuous wide frog head + two eye bumps
      ctx.beginPath();
      ctx.moveTo(-r * 0.18, -r * 0.46);
      ctx.quadraticCurveTo(0, -r * 0.5, r * 0.18, -r * 0.46);
      // Right eye bump
      ctx.bezierCurveTo(r * 0.26, -r * 0.96, r * 0.86, -r * 0.88, r * 0.82, -r * 0.26);
      // Wide cheek -> chin -> left cheek
      ctx.bezierCurveTo(r * 1.12, r * 0.16, r * 0.84, r * 0.84, 0, r * 0.84);
      ctx.bezierCurveTo(-r * 0.84, r * 0.84, -r * 1.12, r * 0.16, -r * 0.82, -r * 0.26);
      // Left eye bump
      ctx.bezierCurveTo(-r * 0.86, -r * 0.88, -r * 0.26, -r * 0.96, -r * 0.18, -r * 0.46);
      ctx.closePath();
      break;
    }
    case 'penguin': {
      // Single continuous plump penguin body + side flippers
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.92);
      ctx.bezierCurveTo(r * 0.58, -r * 0.92, r * 0.8, -r * 0.48, r * 0.8, -r * 0.16);
      // Right flipper
      ctx.bezierCurveTo(r * 1.06, r * 0.08, r * 1.1, r * 0.48, r * 0.9, r * 0.54);
      ctx.quadraticCurveTo(r * 0.78, r * 0.56, r * 0.72, r * 0.42);
      // Bottom -> left flipper
      ctx.bezierCurveTo(r * 0.6, r * 0.86, r * 0.28, r * 0.94, 0, r * 0.94);
      ctx.bezierCurveTo(-r * 0.28, r * 0.94, -r * 0.6, r * 0.86, -r * 0.72, r * 0.42);
      ctx.quadraticCurveTo(-r * 0.78, r * 0.56, -r * 0.9, r * 0.54);
      ctx.bezierCurveTo(-r * 1.1, r * 0.48, -r * 1.06, r * 0.08, -r * 0.8, -r * 0.16);
      ctx.bezierCurveTo(-r * 0.8, -r * 0.48, -r * 0.58, -r * 0.92, 0, -r * 0.92);
      ctx.closePath();
      break;
    }
    case 'chick': {
      // Single continuous plump chick + top feather tuft
      ctx.beginPath();
      ctx.moveTo(-r * 0.18, -r * 0.74);
      ctx.bezierCurveTo(-r * 0.26, -r * 1.08, -r * 0.02, -r * 1.08, 0, -r * 0.82);
      ctx.bezierCurveTo(r * 0.08, -r * 1.06, r * 0.3, -r * 0.98, r * 0.18, -r * 0.74);
      ctx.bezierCurveTo(r * 0.74, -r * 0.66, r * 0.94, -r * 0.18, r * 0.9, r * 0.18);
      ctx.bezierCurveTo(r * 0.88, r * 0.72, r * 0.48, r * 0.94, 0, r * 0.94);
      ctx.bezierCurveTo(-r * 0.48, r * 0.94, -r * 0.88, r * 0.72, -r * 0.9, r * 0.18);
      ctx.bezierCurveTo(-r * 0.94, -r * 0.18, -r * 0.74, -r * 0.66, -r * 0.18, -r * 0.74);
      ctx.closePath();
      break;
    }
    case 'slime': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.04);
      ctx.bezierCurveTo(r * 0.22, -r * 0.65, r * 1.04, -r * 0.32, r * 1.02, r * 0.36);
      ctx.bezierCurveTo(r * 1.0, r * 0.84, r * 0.48, r * 0.86, 0, r * 0.86);
      ctx.bezierCurveTo(-r * 0.48, r * 0.86, -r * 1.0, r * 0.84, -r * 1.02, r * 0.36);
      ctx.bezierCurveTo(-r * 1.04, -r * 0.32, -r * 0.22, -r * 0.65, 0, -r * 1.04);
      ctx.closePath();
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.08);
      ctx.bezierCurveTo(r * 0.42, -r * 0.68, r * 0.36, -r * 0.32, r * 0.64, -r * 0.48);
      ctx.bezierCurveTo(r * 0.98, -r * 0.05, r * 0.96, r * 0.88, 0, r * 0.92);
      ctx.bezierCurveTo(-r * 0.96, r * 0.88, -r * 1.02, -r * 0.15, -r * 0.54, -r * 0.46);
      ctx.bezierCurveTo(-r * 0.28, -r * 0.62, -r * 0.24, -r * 0.82, 0, -r * 1.08);
      ctx.closePath();
      break;
    }
    case 'leaf': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.06);
      ctx.bezierCurveTo(r * 0.98, -r * 0.56, r * 1.06, r * 0.48, 0, r * 0.94);
      ctx.bezierCurveTo(-r * 1.06, r * 0.48, -r * 0.98, -r * 0.56, 0, -r * 1.06);
      ctx.closePath();
      break;
    }
    case 'moon': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.96, -Math.PI * 0.38, Math.PI * 0.38, true);
      ctx.bezierCurveTo(r * 0.12, r * 0.55, r * 0.12, -r * 0.55, Math.cos(-Math.PI * 0.38) * r * 0.96, Math.sin(-Math.PI * 0.38) * r * 0.96);
      ctx.closePath();
      break;
    }
    case 'acorn': {
      // Single continuous acorn (stem -> cap -> nut -> cap -> stem)
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, -r * 0.94);
      ctx.quadraticCurveTo(0, -r * 1.0, r * 0.1, -r * 0.94);
      ctx.lineTo(r * 0.12, -r * 0.64);
      ctx.bezierCurveTo(r * 0.78, -r * 0.62, r * 0.98, -r * 0.36, r * 0.94, -r * 0.14);
      ctx.quadraticCurveTo(r * 0.92, -r * 0.02, r * 0.78, -r * 0.02);
      ctx.bezierCurveTo(r * 0.8, r * 0.56, r * 0.44, r * 0.94, 0, r * 0.96);
      ctx.bezierCurveTo(-r * 0.44, r * 0.94, -r * 0.8, r * 0.56, -r * 0.78, -r * 0.02);
      ctx.quadraticCurveTo(-r * 0.92, -r * 0.02, -r * 0.94, -r * 0.14);
      ctx.bezierCurveTo(-r * 0.98, -r * 0.36, -r * 0.78, -r * 0.62, -r * 0.12, -r * 0.64);
      ctx.closePath();
      break;
    }
    case 'mushroom': {
      // Single continuous toadstool mushroom (domed cap -> stem -> cap)
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88);
      ctx.bezierCurveTo(r * 0.78, -r * 0.88, r * 1.06, -r * 0.34, r * 1.0, 0);
      ctx.quadraticCurveTo(r * 0.96, r * 0.16, r * 0.48, r * 0.16);
      ctx.lineTo(r * 0.48, r * 0.62);
      ctx.quadraticCurveTo(r * 0.48, r * 0.9, 0, r * 0.9);
      ctx.quadraticCurveTo(-r * 0.48, r * 0.9, -r * 0.48, r * 0.62);
      ctx.lineTo(-r * 0.48, r * 0.16);
      ctx.quadraticCurveTo(-r * 0.96, r * 0.16, -r * 1.0, 0);
      ctx.bezierCurveTo(-r * 1.06, -r * 0.34, -r * 0.78, -r * 0.88, 0, -r * 0.88);
      ctx.closePath();
      break;
    }
    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.98);
      ctx.quadraticCurveTo(r * 0.9, -r * 0.88, r * 0.92, -r * 0.52);
      ctx.bezierCurveTo(r * 0.94, r * 0.28, r * 0.48, r * 0.78, 0, r * 0.98);
      ctx.bezierCurveTo(-r * 0.48, r * 0.78, -r * 0.94, r * 0.28, -r * 0.92, -r * 0.52);
      ctx.quadraticCurveTo(-r * 0.9, -r * 0.88, 0, -r * 0.98);
      ctx.closePath();
      break;
    }
    case 'sparkle': {
      const pts: Array<[number, number]> = [];
      for (let i = 0; i < 8; i++) {
        const angle = -Math.PI / 2 + (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 1.1 : r * 0.52;
        pts.push([Math.cos(angle) * rad, Math.sin(angle) * rad]);
      }
      drawRoundedPolygon(ctx, pts, r * 0.22);
      break;
    }
    case 'peeker': {
      // Sculpted dome/bell blob with flared shoulders and flat-rounded base
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.94);
      ctx.bezierCurveTo(r * 0.52, -r * 0.94, r * 0.72, -r * 0.36, r * 0.86, r * 0.12);
      ctx.bezierCurveTo(r * 1.04, r * 0.48, r * 0.96, r * 0.84, r * 0.52, r * 0.84);
      ctx.lineTo(-r * 0.52, r * 0.84);
      ctx.bezierCurveTo(-r * 0.96, r * 0.84, -r * 1.04, r * 0.48, -r * 0.86, r * 0.12);
      ctx.bezierCurveTo(-r * 0.72, -r * 0.36, -r * 0.52, -r * 0.94, 0, -r * 0.94);
      ctx.closePath();
      break;
    }
  }
}

/**
 * Extra mechanical antennae for `mech` and `droid` drawn behind/above the head.
 */
export function drawBotAntennae(
  ctx: CanvasRenderingContext2D,
  type: BotType,
  r: number,
  midColor: string,
  highlightColor: string,
  tilt: number
) {
  if (type === 'mech') {
    const stems: Array<[number, number]> = [
      [-r * 0.46, -0.22 + tilt * 0.5],
      [r * 0.46, 0.22 + tilt * 0.5],
    ];
    for (const [bx, angle] of stems) {
      const by = -r * 0.66;
      const tipX = bx + Math.sin(angle) * r * 0.36;
      const tipY = by - Math.cos(angle) * r * 0.36;
      ctx.save();
      ctx.strokeStyle = midColor;
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = highlightColor;
      ctx.beginPath();
      ctx.arc(tipX, tipY, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'droid') {
    const by = -r * 0.9;
    const tipX = tilt * r * 0.25;
    const tipY = by - r * 0.28;
    ctx.save();
    ctx.strokeStyle = midColor;
    ctx.lineWidth = Math.max(2, r * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = highlightColor;
    ctx.beginPath();
    ctx.arc(tipX, tipY, r * 0.095, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Foreground sculpted details (e.g., resting arms/paws for `peeker`).
 */
export function drawBotForegroundDetails(
  ctx: CanvasRenderingContext2D,
  type: BotType,
  r: number,
  shading: BotShading,
  palette: { highlight: string; mid: string; deep: string }
) {
  if (type !== 'peeker') return;

  ctx.save();
  // Clip to body silhouette so paws stay cleanly integrated along the bottom edge
  traceBotBody(ctx, 'peeker', r, 0);
  ctx.clip();

  for (const side of [-1, 1]) {
    const px = side * r * 0.58;
    const py = r * 0.68;
    const rx = r * 0.28;
    const ry = r * 0.22;
    const rot = side * -0.28;

    // Soft ambient-occlusion crease behind each paw
    if (shading !== 'flat') {
      ctx.save();
      ctx.fillStyle = palette.deep;
      ctx.globalAlpha = shading === 'clay' ? 0.52 : 0.36;
      ctx.filter = `blur(${Math.max(1.2, r * 0.035).toFixed(1)}px)`;
      ctx.beginPath();
      ctx.ellipse(px - side * r * 0.03, py - r * 0.04, rx * 1.06, ry * 1.08, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Paw volume
    ctx.save();
    if (shading === 'flat') {
      ctx.fillStyle = palette.mid;
    } else if (shading === 'crisp') {
      ctx.fillStyle = palette.highlight;
    } else {
      const grad = ctx.createRadialGradient(
        px - side * r * 0.04,
        py - r * 0.08,
        r * 0.02,
        px,
        py,
        rx * 1.15
      );
      grad.addColorStop(0, palette.highlight);
      grad.addColorStop(0.65, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
    }
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
