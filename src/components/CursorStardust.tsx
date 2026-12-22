import React, { useEffect, useRef } from 'react';

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
  color: string;
}

const COLORS = ['#FBBF24', '#22D3EE', '#C084FC', '#FB7185', '#34D399', '#FEF08A'];

interface CursorStardustProps {
  enabled: boolean;
}

export const CursorStardust: React.FC<CursorStardustProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === 'undefined') return;
    // Automatically disable on touch-only mobile screens so fingers don't obstruct view
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: StarParticle[] = [];
    let rafId: number | null = null;
    let lastSpawn = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const drawFourPointStar = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      radius: number,
      rot: number,
      color: string,
      alpha: number
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      // Fast 2-layer glow star without expensive Canvas2D shadowBlur!
      c.globalAlpha = Math.max(0, alpha * 0.32);
      c.fillStyle = color;
      c.beginPath();
      c.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
      c.fill();

      c.globalAlpha = Math.max(0, alpha);
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? radius : radius * 0.36;
        const angle = (i * Math.PI) / 4;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      c.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) {
          particles.splice(i, 1);
        } else {
          drawFourPointStar(ctx, p.x, p.y, p.size, p.rotation, p.color, p.alpha);
        }
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 22) return;
      lastSpawn = now;

      for (let k = 0; k < 2; k++) {
        particles.push({
          x: e.clientX + (Math.random() - 0.5) * 10,
          y: e.clientY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.15,
          vy: (Math.random() - 0.7) * 1.1,
          size: 3.2 + Math.random() * 4.2,
          alpha: 0.92,
          decay: 0.018 + Math.random() * 0.014,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 0.09,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }

      if (particles.length > 90) {
        particles.splice(0, particles.length - 90);
      }

      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-40"
      aria-hidden="true"
    />
  );
};
