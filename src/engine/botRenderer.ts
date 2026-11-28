import type { BotConfig } from '../types/bot';
import { computePalette } from './colorUtils';
import { drawBotAntennae, drawBotForegroundDetails, traceBotBody } from './shapes';

export interface RenderFrameState {
  time: number;
  pointerX: number; // -1 to 1 relative to avatar center
  pointerY: number; // -1 to 1 relative to avatar center
  pointerActive: boolean;
  bounceImpulse: number; // 0 to 1 decaying click impulse
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  hopHeight: number,
  shadowPct: number
) {
  const alpha = Math.max(0.06, 0.28 * (shadowPct / 100) * (1 - hopHeight * 0.45));
  const rx = r * (0.76 - hopHeight * 0.18);
  const ry = r * (0.16 - hopHeight * 0.04);
  ctx.save();
  const grad = ctx.createRadialGradient(cx, cy + r * 1.05, 0, cx, cy + r * 1.05, rx);
  grad.addColorStop(0, `rgba(0, 0, 0, ${alpha.toFixed(3)})`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 1.05, rx, Math.max(2, ry), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFabricFuzz(
  ctx: CanvasRenderingContext2D,
  config: BotConfig,
  r: number,
  fuzzColor: string,
  time: number
) {
  if (config.shading !== 'fabric') return;
  const fuzzScale = (config.edgeFuzz / 100) * (config.furLength / 100);
  if (fuzzScale <= 0.05) return;

  ctx.save();
  traceBotBody(ctx, config.type, r, time);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = fuzzColor;
  ctx.lineWidth = Math.max(1.5, r * 0.08 * fuzzScale);
  ctx.filter = `blur(${Math.max(1, r * 0.025 * fuzzScale).toFixed(1)}px)`;
  ctx.stroke();
  ctx.restore();
}

function fillShadedBody(
  ctx: CanvasRenderingContext2D,
  config: BotConfig,
  r: number,
  palette: ReturnType<typeof computePalette>,
  time: number
) {
  if (config.shading === 'flat') {
    ctx.fillStyle = palette.mid;
    ctx.fill();
    return;
  }

  if (config.shading === 'clay') {
    // Soft sculpted 3D matte clay / vinyl shading:
    // Broad overhead-front studio light with smooth subsurface-like falloff
    const grad = ctx.createRadialGradient(
      -r * 0.08,
      -r * 0.42,
      r * 0.1,
      0,
      r * 0.15,
      r * 1.28
    );
    grad.addColorStop(0, palette.highlight);
    grad.addColorStop(0.55, palette.mid);
    grad.addColorStop(1, palette.deep);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();

    // Soft ambient occlusion vignette along bottom & lower sides
    const aoGrad = ctx.createLinearGradient(0, -r * 0.2, 0, r * 1.05);
    aoGrad.addColorStop(0, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
    aoGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = aoGrad;
    ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);

    // Subtle matte studio rim/bounce light
    if (config.backLight > 0) {
      ctx.strokeStyle = palette.rim;
      ctx.lineWidth = r * 0.12;
      ctx.globalAlpha = Math.min(0.45, (config.backLight / 100) * 0.28);
      ctx.filter = `blur(${Math.max(1.5, r * 0.055).toFixed(1)}px)`;
      ctx.stroke();
      ctx.filter = 'none';
    }

    // Soft broad matte sheen on upper dome (not sharp glossy)
    if (config.sheen > 4) {
      ctx.globalAlpha = (config.sheen / 100) * 0.24;
      const matteGlow = ctx.createRadialGradient(
        -r * 0.14,
        -r * 0.48,
        0,
        -r * 0.14,
        -r * 0.48,
        r * 0.55
      );
      matteGlow.addColorStop(0, 'rgba(255,255,255,0.85)');
      matteGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = matteGlow;
      ctx.beginPath();
      ctx.ellipse(-r * 0.14, -r * 0.48, r * 0.42, r * 0.26, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  if (config.shading === 'crisp') {
    // True silhouette-following cel-shading:
    // 1. Base shadow fill, then shifted mid-tone fill clipped to silhouette for a razor-sharp bottom-right shadow band
    ctx.fillStyle = palette.deep;
    ctx.fill();

    ctx.save();
    ctx.clip();

    const shift = r * (0.09 + (config.depth / 100) * 0.08);
    ctx.save();
    ctx.translate(-shift, -shift * 1.1);
    traceBotBody(ctx, config.type, r, time);
    ctx.fillStyle = palette.mid;
    ctx.fill();
    ctx.restore();

    // 2. Crisp top-left rim light clipped to the lit top-left half-plane
    if (config.backLight > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-r * 1.5, r * 1.1);
      ctx.lineTo(r * 1.1, -r * 1.5);
      ctx.lineTo(-r * 1.5, -r * 1.5);
      ctx.closePath();
      ctx.clip();

      ctx.translate(r * 0.045, r * 0.05);
      traceBotBody(ctx, config.type, r, time);
      ctx.strokeStyle = palette.rim;
      ctx.lineWidth = Math.max(2, r * 0.055);
      ctx.globalAlpha = Math.min(0.65, (config.backLight / 100) * 0.48);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Subtle crisp specular pill if sheen > 0
    if (config.sheen > 5) {
      ctx.fillStyle = palette.highlight;
      ctx.globalAlpha = Math.min(0.55, (config.sheen / 100) * 0.55);
      ctx.beginPath();
      ctx.ellipse(-r * 0.32, -r * 0.42, r * 0.18, r * 0.075, -0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  // Fabric, Plastic, Smooth: 3D directional radial gradient
  const grad = ctx.createRadialGradient(
    -r * 0.32,
    -r * 0.38,
    r * 0.08,
    r * 0.12,
    r * 0.18,
    r * 1.32
  );
  grad.addColorStop(0, palette.highlight);
  grad.addColorStop(0.52, palette.mid);
  grad.addColorStop(1, palette.deep);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Back/Rim light along top-right & bottom edge
  if (config.backLight > 0) {
    ctx.strokeStyle = palette.rim;
    ctx.lineWidth = r * 0.14;
    ctx.globalAlpha = Math.min(0.65, (config.backLight / 100) * 0.36);
    ctx.filter = `blur(${Math.max(1.5, r * 0.05).toFixed(1)}px)`;
    ctx.stroke();
    ctx.filter = 'none';
  }

  // Plush micro-grain for fabric
  if (config.shading === 'fabric' && config.furLength > 10) {
    const dots = 70;
    const furAlpha = Math.min(0.18, (config.furLength / 100) * 0.12);
    for (let i = 0; i < dots; i++) {
      // Deterministic golden-angle distribution
      const angle = i * 2.399963;
      const dist = Math.sqrt((i + 0.5) / dots) * r * 0.92;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      ctx.fillStyle = i % 2 === 0 ? palette.highlight : palette.deep;
      ctx.globalAlpha = furAlpha;
      ctx.beginPath();
      ctx.arc(dx, dy, Math.max(0.8, r * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Glossy specular sheen for plastic / smooth
  const sheenFactor =
    config.shading === 'plastic'
      ? Math.max(0.45, config.sheen / 100)
      : config.sheen / 100;

  if (sheenFactor > 0.03 && config.shading !== 'fabric') {
    ctx.globalAlpha = sheenFactor * 0.65;
    const specGrad = ctx.createLinearGradient(-r * 0.5, -r * 0.8, -r * 0.1, -r * 0.1);
    specGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
    specGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.42, r * 0.34, r * 0.16, -0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawEyes(
  ctx: CanvasRenderingContext2D,
  config: BotConfig,
  r: number,
  frame: RenderFrameState,
  palette: ReturnType<typeof computePalette>
) {
  const { time, pointerX, pointerY, pointerActive } = frame;
  const eyeCenterX = config.type === 'moon' ? -r * 0.34 : 0;
  const eyeSpacing =
    config.type === 'moon' ? r * 0.18 : config.type === 'peeker' ? r * 0.21 : r * 0.28;
  const baseEyeY =
    config.type === 'drop' ? r * 0.14 : config.type === 'peeker' ? -r * 0.16 : -r * 0.03;

  const isStatic = config.state === 'static';

  // Natural glancing when pointer isn't hovering (disabled in static state)
  const autoLookX = isStatic
    ? 0
    : config.state === 'working'
      ? Math.sin(time * 3.4) * 0.38
      : Math.sin(time * 0.9) * 0.45 * Math.max(0, Math.sin(time * 0.37));
  const autoLookY = isStatic
    ? 0
    : config.state === 'working'
      ? -0.15 + Math.cos(time * 6.8) * 0.12
      : Math.cos(time * 0.7) * 0.18;

  const lookX = isStatic ? 0 : (pointerActive ? pointerX : autoLookX) * r * 0.085;
  const lookY = isStatic ? 0 : (pointerActive ? pointerY : autoLookY) * r * 0.065;

  // Periodic blinking every ~3.8s (disabled in static state)
  const blinkCycle = (time * 0.85) % 3.8;
  const isBlinking = !isStatic && blinkCycle > 3.64;

  ctx.save();
  ctx.fillStyle = config.ink;
  ctx.strokeStyle = config.ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const side of [-1, 1]) {
    const ex = eyeCenterX + side * eyeSpacing + lookX;
    const ey = baseEyeY + lookY;

    if (config.state === 'sleeping') {
      // Closed sleepy U-shaped arcs
      ctx.lineWidth = Math.max(2, r * 0.085);
      ctx.beginPath();
      ctx.arc(ex, ey + r * 0.02, r * 0.11, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (config.state === 'happy' || frame.bounceImpulse > 0.35) {
      // Joyful ^ ^ arcs
      ctx.lineWidth = Math.max(2, r * 0.085);
      ctx.beginPath();
      ctx.arc(ex, ey + r * 0.06, r * 0.115, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else if (isBlinking) {
      ctx.lineWidth = Math.max(2, r * 0.08);
      ctx.beginPath();
      ctx.moveTo(ex - r * 0.09, ey);
      ctx.lineTo(ex + r * 0.09, ey);
      ctx.stroke();
    } else {
      // Expressive oval eyes
      const ew = config.type === 'peeker' ? r * 0.105 : r * 0.095;
      const eh =
        config.state === 'working'
          ? r * 0.145
          : config.type === 'peeker'
            ? r * 0.16
            : r * 0.135;

      // Subtle recessed eye socket ambient occlusion for clay shading
      if (config.shading === 'clay') {
        ctx.save();
        ctx.fillStyle = palette.deep;
        ctx.globalAlpha = 0.55;
        ctx.filter = `blur(${Math.max(1, r * 0.025).toFixed(1)}px)`;
        ctx.beginPath();
        ctx.ellipse(ex, ey + r * 0.012, ew * 1.18, eh * 1.14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.ellipse(ex, ey, ew, eh, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny lively eye catchlight for plastic/smooth/clay
      if (config.shading === 'plastic' || config.shading === 'smooth') {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(ex - ew * 0.28, ey - eh * 0.32, Math.max(1, ew * 0.28), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = config.ink;
      } else if (config.shading === 'clay') {
        // Soft satin 3D bead highlight on inset clay eye
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(ex - ew * 0.22, ey - eh * 0.28, ew * 0.3, eh * 0.24, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = config.ink;
      }
    }
  }

  // Sleeping floating Zzz particles
  if (config.state === 'sleeping') {
    ctx.font = `700 ${Math.max(9, Math.round(r * 0.24))}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const phase = ((time * 0.45 + i * 0.33) % 1);
      const zx = r * 0.52 + phase * r * 0.36 + Math.sin(phase * 6) * r * 0.06;
      const zy = -r * 0.45 - phase * r * 0.65;
      ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.78;
      ctx.fillStyle = config.ink;
      ctx.fillText('z', zx, zy);
    }
  }

  ctx.restore();
}

/**
 * Renders one frame of the BotAvatar onto a 2D canvas context.
 */
export function renderBotFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: BotConfig,
  frame: RenderFrameState
) {
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2 + height * 0.04;
  const r = Math.min(width, height) * 0.33;

  const t = frame.time;

  // Motion physics per state
  let hop = 0;
  let tilt = 0;
  let scaleX = 1;
  let scaleY = 1;

  if (config.state === 'static') {
    // Static: completely still, no breathing, hopping, or tilt
  } else if (config.state === 'working') {
    const wave = Math.abs(Math.sin(t * 4.8));
    hop = wave * 0.24;
    tilt = Math.sin(t * 4.8) * 0.08;
    const stretch = (wave - 0.5) * 0.14;
    scaleX = 1 - stretch;
    scaleY = 1 + stretch;
  } else if (config.state === 'happy') {
    const wave = Math.abs(Math.sin(t * 5.6));
    hop = wave * 0.28;
    tilt = Math.sin(t * 5.6) * 0.12;
    scaleX = 1 - (wave - 0.5) * 0.16;
    scaleY = 1 + (wave - 0.5) * 0.16;
  } else if (config.state === 'sleeping') {
    const breath = Math.sin(t * 1.4);
    scaleX = 1 + breath * 0.035;
    scaleY = 1 - breath * 0.035;
    tilt = -0.06 + Math.sin(t * 0.7) * 0.02;
  } else {
    // Idle: gentle breathing + occasional micro-hop
    const breath = Math.sin(t * 2.1);
    const microHop = Math.max(0, Math.sin(t * 0.9) - 0.85) * 0.8;
    hop = microHop;
    tilt = Math.sin(t * 1.1) * 0.045;
    scaleX = 1 + breath * 0.02 - microHop * 0.08;
    scaleY = 1 - breath * 0.02 + microHop * 0.08;
  }

  // Add interactive click bounce impulse (disabled in static state)
  if (config.state !== 'static' && frame.bounceImpulse > 0.01) {
    hop += Math.sin(frame.bounceImpulse * Math.PI) * 0.32;
    scaleX -= frame.bounceImpulse * 0.1;
    scaleY += frame.bounceImpulse * 0.12;
  }

  const palette = computePalette(
    config.color,
    config.brightness,
    config.saturation,
    config.shadow,
    config.depth
  );

  // 1. Ground shadow
  drawGroundShadow(ctx, cx, cy, r, hop, config.shadow);

  // 2. Transform into avatar local space
  ctx.save();
  ctx.translate(cx, cy - hop * r * 0.6);
  ctx.rotate(tilt);
  ctx.scale(scaleX, scaleY);

  // 3. Antennae (for mech / droid)
  drawBotAntennae(ctx, config.type, r, palette.mid, palette.highlight, tilt);

  // 4. Edge fuzz (for fabric)
  drawFabricFuzz(ctx, config, r, palette.fuzz, t);

  // 5. Shaded body
  traceBotBody(ctx, config.type, r, t);
  fillShadedBody(ctx, config, r, palette, t);

  // 6. Foreground body details (e.g. peeker resting paws)
  drawBotForegroundDetails(ctx, config.type, r, config.shading, palette);

  // 7. Living face (eyes)
  drawEyes(ctx, config, r, frame, palette);

  ctx.restore();
}
