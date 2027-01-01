import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  wobble: number;
  wobbleSpeed: number;
}

/**
 * Full-viewport Snow-to-Sun living atmosphere:
 * - Northern stops (PA / NC / GA): crisp, visible slate-tinted winter snowfall + cool frost mist
 * - Southern stops (TX / AZ / FL / CA): warm desert golden sun-wash + gentle floating amber dust motes
 */
export const SnowAtmosphere: React.FC = () => {
  const { activeStop, snowEnabled } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isSnowMode = activeStop.snowIntensity > 0.05;
  const snowStrength = isSnowMode ? Math.max(0.38, activeStop.snowIntensity) : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!snowEnabled) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = isSnowMode
      ? Math.round(58 + 54 * snowStrength)
      : 32;

    const particles: Particle[] = Array.from({ length: count }, () =>
      isSnowMode
        ? {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 2.0 + Math.random() * 3.4,
            vx: -0.45 - Math.random() * 1.15 * snowStrength,
            vy: 0.9 + Math.random() * 1.9 * snowStrength,
            alpha: 0.55 + Math.random() * 0.4,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.018 + Math.random() * 0.025,
          }
        : {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.8 + Math.random() * 3.2,
            vx: 0.15 + Math.random() * 0.35,
            vy: -0.18 - Math.random() * 0.35,
            alpha: 0.18 + Math.random() * 0.28,
            wobble: Math.random() * Math.PI * 2,
            wobbleSpeed: 0.012 + Math.random() * 0.018,
          }
    );

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (isSnowMode) {
        const mist = ctx.createLinearGradient(0, 0, 0, Math.min(height * 0.42, 340));
        mist.addColorStop(0, `rgba(148, 184, 224, ${0.26 * snowStrength})`);
        mist.addColorStop(0.55, `rgba(205, 222, 240, ${0.1 * snowStrength})`);
        mist.addColorStop(1, 'rgba(254, 249, 239, 0)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, 0, width, Math.min(height * 0.42, 340));

        for (const p of particles) {
          if (animate) {
            p.wobble += p.wobbleSpeed;
            p.x += p.vx + Math.sin(p.wobble) * 0.55;
            p.y += p.vy;

            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 249, 255, ${p.alpha * Math.min(1, snowStrength + 0.15)})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(54, 88, 128, ${0.42 * p.alpha})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      } else {
        const sunGlow = ctx.createRadialGradient(
          width * 0.86,
          72,
          20,
          width * 0.86,
          72,
          Math.max(width * 0.55, 420)
        );
        sunGlow.addColorStop(0, 'rgba(235, 165, 86, 0.16)');
        sunGlow.addColorStop(0.55, 'rgba(217, 134, 62, 0.05)');
        sunGlow.addColorStop(1, 'rgba(254, 249, 239, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, width, height);

        for (const p of particles) {
          if (animate) {
            p.wobble += p.wobbleSpeed;
            p.x += p.vx + Math.sin(p.wobble) * 0.25;
            p.y += p.vy;

            if (p.y < -10) {
              p.y = height + 10;
              p.x = Math.random() * width;
            }
            if (p.x > width + 10) p.x = -10;
            if (p.x < -10) p.x = width + 10;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(189, 86, 33, ${p.alpha * 0.45})`;
          ctx.fill();
        }
      }

      if (animate) {
        rafId = requestAnimationFrame(() => drawFrame(true));
      }
    };

    drawFrame(!prefersReduced);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [snowEnabled, isSnowMode, snowStrength]);

  if (!snowEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 w-full h-full transition-opacity duration-500"
    />
  );
};
