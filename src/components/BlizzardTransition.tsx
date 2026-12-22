import React, { useEffect, useRef } from 'react';

interface BlizzardTransitionProps {
  active: boolean;
  onPeakCover?: () => void;
  onComplete: () => void;
}

interface FlakeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  layer: 0 | 1 | 2; // 0 far powder, 1 mid crystal, 2 near soft bokeh snow
  swirlPhase: number;
  swirlAmp: number;
  rotation: number;
  vRot: number;
  isSparkle: boolean;
  sparkleColor: string;
}

interface WindRibbon {
  yFrac: number;
  phase: number;
  speedMul: number;
  thickness: number;
  alpha: number;
  amp: number;
  lengthFrac: number;
  delay: number;
}

/**
 * Full-screen AAA Horizontal Blizzard Sweep Transition.
 * Sweeps a multi-layered arctic snowstorm (translucent frost mist wall, flowing wind ribbons,
 * 280 multi-depth motion-blurred snowflakes & aurora frost glints) from left to right across the viewport.
 * Fires `onPeakCover` right as the densest frost curtain passes center so scene transitions feel seamless!
 */
export const BlizzardTransition: React.FC<BlizzardTransitionProps> = ({
  active,
  onPeakCover,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onPeakRef = useRef(onPeakCover);
  onPeakRef.current = onPeakCover;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      const t1 = window.setTimeout(() => onPeakRef.current?.(), 140);
      const t2 = window.setTimeout(() => onCompleteRef.current(), 340);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Build 280 multi-depth snowstorm particles starting just off the left edge
    const isMobile = width < 768;
    const flakeCount = isMobile ? 165 : 280;
    const sparkleColors = ['#fef08a', '#bae6fd', '#ffffff', '#fde68a'];
    const flakes: FlakeParticle[] = [];

    for (let i = 0; i < flakeCount; i++) {
      const r = Math.random();
      const layer: 0 | 1 | 2 = r < 0.45 ? 0 : r < 0.82 ? 1 : 2;
      const isSparkle = i % 7 === 0;
      const baseSpeed =
        layer === 0
          ? 1250 + Math.random() * 650
          : layer === 1
          ? 1650 + Math.random() * 850
          : 2150 + Math.random() * 1050;

      flakes.push({
        // Spread horizontally behind left edge so the storm arrives as a rich dense wave front!
        x: -Math.random() * width * 1.15 - 40,
        y: Math.random() * (height + 160) - 80,
        vx: baseSpeed * (width / 1280 + 0.35),
        vy: (Math.random() - 0.36) * (layer === 2 ? 240 : 140),
        radius:
          layer === 0
            ? 1.6 + Math.random() * 2.2
            : layer === 1
            ? 3.4 + Math.random() * 4.2
            : 8.5 + Math.random() * 11.5,
        alpha:
          layer === 0
            ? 0.48 + Math.random() * 0.4
            : layer === 1
            ? 0.65 + Math.random() * 0.32
            : 0.32 + Math.random() * 0.38,
        layer,
        swirlPhase: Math.random() * Math.PI * 2,
        swirlAmp: (layer === 2 ? 95 : 55) + Math.random() * 55,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6.5,
        isSparkle,
        sparkleColor: sparkleColors[i % sparkleColors.length],
      });
    }

    // Flowing wind gust ribbons streaking across the full viewport
    const ribbonCount = isMobile ? 12 : 20;
    const ribbons: WindRibbon[] = Array.from({ length: ribbonCount }, (_, idx) => ({
      yFrac: (idx + 0.5) / ribbonCount + (Math.random() - 0.5) * 0.05,
      phase: Math.random() * Math.PI * 2,
      speedMul: 0.85 + Math.random() * 0.45,
      thickness: 1.5 + Math.random() * 3.8,
      alpha: 0.16 + Math.random() * 0.28,
      amp: 14 + Math.random() * 26,
      lengthFrac: 0.28 + Math.random() * 0.34,
      delay: Math.random() * 0.18,
    }));

    const drawCrystal = (
      x: number,
      y: number,
      rad: number,
      rot: number,
      alpha: number,
      color: string
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.9, rad * 0.2);
      ctx.lineCap = 'round';
      for (let arm = 0; arm < 6; arm++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -rad);
        if (rad >= 3.6) {
          // Tiny authentic dendrite V-branches on larger crystal arms
          const bY = -rad * 0.62;
          const bLen = rad * 0.34;
          ctx.moveTo(0, bY);
          ctx.lineTo(-bLen * 0.72, bY - bLen * 0.58);
          ctx.moveTo(0, bY);
          ctx.lineTo(bLen * 0.72, bY - bLen * 0.58);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    const TOTAL_DURATION_MS = 1650;
    const startTime = performance.now();
    let lastTime = startTime;
    let peakFired = false;
    let rafId = 0;

    const frame = (now: number) => {
      const elapsedMs = now - startTime;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const progress = Math.min(1, elapsedMs / TOTAL_DURATION_MS);

      // Fire `onPeakCover` at the exact peak whiteout sweep over screen center (~32% progress)
      if (!peakFired && progress >= 0.30) {
        peakFired = true;
        onPeakRef.current?.();
      }

      ctx.clearRect(0, 0, width, height);

      // 1. SWEEPING HORIZONTAL FROST MIST CURTAIN (Left -> Right across full viewport!)
      // Smooth ease-in-out sweep front from -0.45*W to 1.55*W
      const easedSweep =
        progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
      const frontX = (-0.42 + easedSweep * 1.98) * width;
      const bandHalfWidth = width * 0.44;
      // Bell-curve mist intensity: builds quickly, peaks across center, clears cleanly toward end
      const mistEnvelope = Math.sin(Math.min(1, progress * 1.12) * Math.PI);

      if (mistEnvelope > 0.01) {
        const grad = ctx.createLinearGradient(
          frontX - bandHalfWidth,
          height * 0.35,
          frontX + bandHalfWidth,
          height * 0.65
        );
        grad.addColorStop(0, 'rgba(224, 242, 254, 0)');
        grad.addColorStop(0.28, `rgba(232, 245, 255, ${(0.52 * mistEnvelope).toFixed(3)})`);
        grad.addColorStop(0.52, `rgba(248, 252, 255, ${(0.88 * mistEnvelope).toFixed(3)})`);
        grad.addColorStop(0.76, `rgba(219, 238, 255, ${(0.56 * mistEnvelope).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(224, 242, 254, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. FLOWING ARCTIC WIND RIBBON STREAKS
      const tailFade = 1 - Math.max(0, (progress - 0.72) / 0.28);
      for (let r = 0; r < ribbons.length; r++) {
        const rb = ribbons[r];
        const localP = (progress - rb.delay) * rb.speedMul;
        if (localP <= 0 || localP >= 1.15) continue;

        const headX = (-0.15 + localP * 1.55) * width;
        const len = width * rb.lengthFrac;
        const tailX = headX - len;
        const baseY = rb.yFrac * height;

        const rGrad = ctx.createLinearGradient(tailX, baseY, headX, baseY);
        const rAlpha = rb.alpha * tailFade * Math.sin(Math.min(1, localP) * Math.PI);
        rGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        rGrad.addColorStop(0.45, `rgba(240, 249, 255, ${(rAlpha * 0.9).toFixed(3)})`);
        rGrad.addColorStop(0.85, `rgba(255, 255, 255, ${rAlpha.toFixed(3)})`);
        rGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.save();
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = rb.thickness;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const segs = 12;
        for (let s = 0; s <= segs; s++) {
          const f = s / segs;
          const sx = tailX + len * f;
          const sy =
            baseY +
            Math.sin(f * Math.PI * 2.4 + rb.phase + progress * 9) * rb.amp * (0.4 + f * 0.6);
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 3. MULTI-DEPTH MOTION-BLURRED SNOWFLAKES, CRYSTALS & AURORA SPARKLES
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const gustBoost = 0.75 + 0.55 * Math.sin(progress * Math.PI);
        f.x += f.vx * gustBoost * dt;
        f.y += (f.vy + Math.sin(elapsedMs * 0.005 + f.swirlPhase) * f.swirlAmp) * dt;
        f.rotation += f.vRot * dt;

        if (f.x < -60 || f.x > width + 80) continue;

        const a = f.alpha * tailFade;
        if (a <= 0.01) continue;

        if (f.isSparkle) {
          drawCrystal(f.x, f.y, f.radius * 1.15, f.rotation, a, f.sparkleColor);
        } else if (f.layer === 2) {
          // Near bokeh snowball with slight horizontal wind-stretch motion blur!
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.scale(1.65, 0.85);
          const bg = ctx.createRadialGradient(0, 0, 0, 0, 0, f.radius);
          bg.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.95).toFixed(3)})`);
          bg.addColorStop(0.5, `rgba(232, 245, 255, ${(a * 0.45).toFixed(3)})`);
          bg.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (f.layer === 1) {
          drawCrystal(f.x, f.y, f.radius, f.rotation, a * 0.92, '#ffffff');
        } else {
          // Far fast powder snow streaks
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#f0f9ff';
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, f.radius * 2.1, f.radius * 0.85, 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (progress < 1) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        onCompleteRef.current();
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
};
