import confetti from 'canvas-confetti';

const PRISM_5SS_COLORS = ['#FBBF24', '#22D3EE', '#C084FC', '#FB7185', '#34D399', '#FEF08A'];

export function fireGiftUnwrapConfetti(): void {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Center star burst
  confetti({
    particleCount: 75,
    spread: 85,
    startVelocity: 42,
    origin: { x: 0.5, y: 0.56 },
    shapes: ['star', 'circle'],
    colors: PRISM_5SS_COLORS,
    scalar: 1.05,
    zIndex: 9999,
  });

  // Dual side festive cannons after 220ms
  window.setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 60,
      spread: 58,
      origin: { x: 0.08, y: 0.72 },
      shapes: ['star', 'circle'],
      colors: PRISM_5SS_COLORS,
      zIndex: 9999,
    });
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 58,
      origin: { x: 0.92, y: 0.72 },
      shapes: ['star', 'circle'],
      colors: PRISM_5SS_COLORS,
      zIndex: 9999,
    });
  }, 220);
}

export function fireWishLaunchFireworks(): void {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  confetti({
    particleCount: 65,
    spread: 100,
    startVelocity: 36,
    origin: { x: 0.5, y: 0.42 },
    shapes: ['star', 'circle'],
    colors: PRISM_5SS_COLORS,
    scalar: 1.12,
    ticks: 180,
    zIndex: 9999,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 38,
      spread: 120,
      startVelocity: 26,
      origin: { x: 0.46, y: 0.34 },
      shapes: ['star'],
      colors: ['#FBBF24', '#22D3EE', '#FB7185'],
      scalar: 1.2,
      zIndex: 9999,
    });
  }, 280);
}
