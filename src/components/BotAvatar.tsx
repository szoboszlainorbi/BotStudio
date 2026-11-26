import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import type { BotConfig } from '../types/bot';
import { renderBotFrame } from '../engine/botRenderer';

export interface BotAvatarProps {
  config: BotConfig;
  size?: number;
  paused?: boolean;
  interactive?: boolean;
  className?: string;
  ariaLabel?: string;
}

export interface BotAvatarHandle {
  exportPng: () => string | null;
}

export const BotAvatar = forwardRef<BotAvatarHandle, BotAvatarProps>(
  function BotAvatar(
    { config, size, paused = false, interactive = true, className = '', ariaLabel },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const configRef = useRef(config);
    configRef.current = config;

    const pausedRef = useRef(paused);
    pausedRef.current = paused;

    const animStateRef = useRef({
      time: Math.random() * 10,
      pointerX: 0,
      pointerY: 0,
      pointerActive: false,
      bounceImpulse: 0,
    });

    const displaySize = size ?? config.size;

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
      canvas.width = pixelSize;
      canvas.height = pixelSize;

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let rafId = 0;
      let lastTs = performance.now();

      const tick = (now: number) => {
        const rawDt = Math.min(0.05, (now - lastTs) / 1000);
        lastTs = now;

        const st = animStateRef.current;
        const cfg = configRef.current;

        if (!pausedRef.current && !reducedMotion) {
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
    }, [displaySize]);

    useEffect(() => {
      if (!interactive) {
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
    }, [interactive]);

    const handleClick = () => {
      if (!interactive) return;
      animStateRef.current.bounceImpulse = 1;
    };

    return (
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel ?? `${config.type} bot avatar in ${config.state} state`}
        className={`bot-avatar-canvas ${interactive ? 'is-interactive' : ''} ${className}`}
        style={{ width: displaySize, height: displaySize }}
        onClick={handleClick}
      />
    );
  }
);
