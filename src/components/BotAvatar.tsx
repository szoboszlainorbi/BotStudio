import { useEffect, useImperativeHandle, useMemo, useRef, forwardRef } from 'react';
import { DEFAULT_BOT_CONFIG, type BotConfig } from '../types/bot';
import { renderBotFrame } from '../engine/botRenderer';

export interface BotAvatarProps extends Partial<BotConfig> {
  /** Optional config object; individual props override fields in config. */
  config?: Partial<BotConfig>;
  /** Pause animation loop while keeping current frame rendered. */
  paused?: boolean;
  /** Enable viewport pointer eye-tracking and click-to-bounce. */
  interactive?: boolean;
  className?: string;
  ariaLabel?: string;
}

export interface BotAvatarHandle {
  exportPng: () => string | null;
}

export const BotAvatar = forwardRef<BotAvatarHandle, BotAvatarProps>(
  function BotAvatar(
    {
      config,
      type,
      state,
      size,
      shading,
      color,
      ink,
      furLength,
      brightness,
      saturation,
      shadow,
      backLight,
      sheen,
      depth,
      edgeFuzz,
      speed,
      paused = false,
      interactive = true,
      className = '',
      ariaLabel,
    },
    ref
  ) {
    const resolvedConfig = useMemo<BotConfig>(
      () => ({
        ...DEFAULT_BOT_CONFIG,
        ...config,
        ...(type !== undefined && { type }),
        ...(state !== undefined && { state }),
        ...(size !== undefined && { size }),
        ...(shading !== undefined && { shading }),
        ...(color !== undefined && { color }),
        ...(ink !== undefined && { ink }),
        ...(furLength !== undefined && { furLength }),
        ...(brightness !== undefined && { brightness }),
        ...(saturation !== undefined && { saturation }),
        ...(shadow !== undefined && { shadow }),
        ...(backLight !== undefined && { backLight }),
        ...(sheen !== undefined && { sheen }),
        ...(depth !== undefined && { depth }),
        ...(edgeFuzz !== undefined && { edgeFuzz }),
        ...(speed !== undefined && { speed }),
      }),
      [
        config,
        type,
        state,
        size,
        shading,
        color,
        ink,
        furLength,
        brightness,
        saturation,
        shadow,
        backLight,
        sheen,
        depth,
        edgeFuzz,
        speed,
      ]
    );

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const configRef = useRef(resolvedConfig);
    configRef.current = resolvedConfig;

    const pausedRef = useRef(paused);
    pausedRef.current = paused;

    const animStateRef = useRef({
      time: Math.random() * 10,
      pointerX: 0,
      pointerY: 0,
      pointerActive: false,
      bounceImpulse: 0,
    });

    const displaySize = resolvedConfig.size;
    const isStatic = resolvedConfig.state === 'static';
    const effectiveInteractive = interactive && !isStatic;

    useImperativeHandle(ref, () => ({
      exportPng: () => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        return canvas.toDataURL('image/png');
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelSize = Math.round(displaySize * dpr);
      if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
        canvas.width = pixelSize;
        canvas.height = pixelSize;
      }

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Static or paused: render a single frame with zero requestAnimationFrame overhead
      if (isStatic || paused || reducedMotion) {
        if (isStatic) {
          animStateRef.current.pointerActive = false;
          animStateRef.current.bounceImpulse = 0;
        }
        renderBotFrame(ctx, pixelSize, pixelSize, resolvedConfig, animStateRef.current);
        return;
      }

      let rafId = 0;
      let lastTs = performance.now();

      const tick = (now: number) => {
        const rawDt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const st = animStateRef.current;
        const cfg = configRef.current;

        if (!pausedRef.current) {
          st.time += rawDt * cfg.speed;
        }
        if (st.bounceImpulse > 0) {
          st.bounceImpulse = Math.max(0, st.bounceImpulse - rawDt * 2.4);
        }

        renderBotFrame(ctx, pixelSize, pixelSize, cfg, st);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [displaySize, isStatic, paused, resolvedConfig]);

    useEffect(() => {
      if (!effectiveInteractive) {
        animStateRef.current.pointerActive = false;
        return;
      }

      const handleWindowPointerMove = (e: PointerEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const range = Math.max(200, Math.min(window.innerWidth, window.innerHeight) * 0.45);
        const nx = (e.clientX - cx) / range;
        const ny = (e.clientY - cy) / range;
        animStateRef.current.pointerX = Math.max(-1, Math.min(1, nx));
        animStateRef.current.pointerY = Math.max(-1, Math.min(1, ny));
        animStateRef.current.pointerActive = true;
      };

      const handleWindowLeave = () => {
        animStateRef.current.pointerActive = false;
      };

      window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
      document.addEventListener('mouseleave', handleWindowLeave);
      window.addEventListener('blur', handleWindowLeave);

      return () => {
        window.removeEventListener('pointermove', handleWindowPointerMove);
        document.removeEventListener('mouseleave', handleWindowLeave);
        window.removeEventListener('blur', handleWindowLeave);
      };
    }, [effectiveInteractive]);

    const handleClick = () => {
      if (!effectiveInteractive) return;
      animStateRef.current.bounceImpulse = 1;
    };

    return (
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          ariaLabel ?? `${resolvedConfig.type} bot avatar in ${resolvedConfig.state} state`
        }
        className={`bot-avatar-canvas ${effectiveInteractive ? 'is-interactive' : ''} ${className}`}
        style={{
          width: displaySize,
          height: displaySize,
          display: 'block',
          cursor: effectiveInteractive ? 'pointer' : undefined,
        }}
        onClick={handleClick}
      />
    );
  }
);
