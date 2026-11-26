import type { BotType } from '../types/bot';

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
      // Rounded rectangular head with side ear-pods
      const w = r * 0.92;
      const h = r * 0.78;
      const rad = r * 0.36;
      ctx.beginPath();
      ctx.roundRect(-w, -h * 0.85, w * 2, h * 1.75, rad);
      // Left ear pod
      ctx.roundRect(-w - r * 0.16, -r * 0.24, r * 0.26, r * 0.5, r * 0.12);
      // Right ear pod
      ctx.roundRect(w - r * 0.1, -r * 0.24, r * 0.26, r * 0.5, r * 0.12);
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
      ctx.moveTo(0, -r * 1.08);
      ctx.bezierCurveTo(r * 0.65, -r * 0.35, r * 0.98, r * 0.12, r * 0.92, r * 0.42);
      ctx.arc(0, r * 0.24, r * 0.92, 0.2, Math.PI - 0.2, false);
      ctx.bezierCurveTo(-r * 0.98, r * 0.12, -r * 0.65, -r * 0.35, 0, -r * 1.08);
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
      ctx.beginPath();
      ctx.arc(-r * 0.45, r * 0.18, r * 0.56, Math.PI * 0.5, Math.PI * 1.55);
      ctx.arc(-r * 0.16, -r * 0.32, r * 0.52, Math.PI * 1.05, Math.PI * 1.9);
      ctx.arc(r * 0.32, -r * 0.2, r * 0.48, Math.PI * 1.35, Math.PI * 0.15);
      ctx.arc(r * 0.48, r * 0.22, r * 0.52, -Math.PI * 0.35, Math.PI * 0.5);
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
