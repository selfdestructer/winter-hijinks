import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface Flake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  wobble: number;
}

/**
 * Interactive atmospheric canvas that simulates Bucks County PA winter snow
 * blowing diagonally across the viewport when you're north, then smoothly
 * clears into warm desert sunshine as you scrub or click "Thaw South".
 */
export const SnowAtmosphere: React.FC = () => {
  const { activeStop, snowEnabled } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const intensity = snowEnabled ? activeStop.snowIntensity : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (intensity <= 0.02) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = Math.min(window.innerHeight, 620));

    const flakeCount = Math.round(72 * intensity);
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.8,
      vx: -0.6 - Math.random() * 1.4 * intensity,
      vy: 1.1 + Math.random() * 2.2 * intensity,
      alpha: 0.35 + Math.random() * 0.55,
      wobble: Math.random() * Math.PI * 2,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = Math.min(window.innerHeight, 620);
    };

    window.addEventListener('resize', handleResize);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle cool slate winter mist gradient at top when in PA snow
      const mist = ctx.createLinearGradient(0, 0, 0, height * 0.45);
      mist.addColorStop(0, `rgba(186, 208, 232, ${0.22 * intensity})`);
      mist.addColorStop(1, 'rgba(254, 249, 239, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, width, height * 0.45);

      for (const f of flakes) {
        f.wobble += 0.03;
        f.x += f.vx + Math.sin(f.wobble) * 0.45;
        f.y += f.vy;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x < -8) f.x = width + 8;
        if (f.x > width + 8) f.x = -8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        // Subtle crisp frost snow visible on light cream parchment
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha * intensity})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(71, 98, 130, ${0.28 * intensity})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  if (intensity <= 0.02) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-30 w-full transition-opacity duration-500"
      style={{ height: '620px', opacity: Math.min(1, intensity * 0.95) }}
    />
  );
};
