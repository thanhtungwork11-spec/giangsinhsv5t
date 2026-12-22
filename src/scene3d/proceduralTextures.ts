import * as THREE from 'three';

/**
 * Generates a custom HDR-like Holiday Night & Warm Hearth IBL environment via PMREMGenerator
 * so metallic bells, crystal baubles, satin ribbons, and ice surfaces reflect realistic highlights.
 */
export function createHolidayEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060b1d);

  // Soft arctic sky dome fill
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x162654,
      side: THREE.BackSide,
    })
  );
  envScene.add(skyDome);

  // Cool cyan-violet aurora overhead reflection strip
  const auroraPanel1 = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 3.2, 3.8), side: THREE.DoubleSide })
  );
  auroraPanel1.position.set(-6, 11, -8);
  auroraPanel1.lookAt(0, 0, 0);
  envScene.add(auroraPanel1);

  const auroraPanel2 = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 3.6), side: THREE.DoubleSide })
  );
  auroraPanel2.position.set(8, 12, -6);
  auroraPanel2.lookAt(0, 0, 0);
  envScene.add(auroraPanel2);

  // Crisp warm golden hearth / fairy-light reflection cards around the horizon (makes gold & glass sparkle!)
  const warmPositions = [
    { pos: [10, 3, 9], size: [5, 5], col: [5.5, 3.8, 1.5] },
    { pos: [-11, 2.5, 7], size: [5, 4], col: [4.8, 3.1, 1.3] },
    { pos: [4, 7, 11], size: [3.5, 3.5], col: [6.0, 5.2, 3.6] },
    { pos: [-7, -2, -10], size: [6, 3], col: [3.6, 2.2, 1.0] },
    { pos: [9, -1, -9], size: [5, 3], col: [3.2, 4.0, 5.0] },
  ];

  warmPositions.forEach((p) => {
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(p.size[0], p.size[1]),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(p.col[0], p.col[1], p.col[2]),
        side: THREE.DoubleSide,
      })
    );
    card.position.set(p.pos[0], p.pos[1], p.pos[2]);
    card.lookAt(0, 0, 0);
    envScene.add(card);
  });

  // Snowy ground bounce fill
  const snowFloor = new THREE.Mesh(
    new THREE.CircleGeometry(18, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.28, 0.36, 0.58), side: THREE.DoubleSide })
  );
  snowFloor.rotation.x = -Math.PI / 2;
  snowFloor.position.y = -6;
  envScene.add(snowFloor);

  const renderTarget = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return renderTarget.texture;
}

/**
 * Soft radial glow sprite texture (sRGB) for fairy halos, snow crystals, and star glints.
 */
export function createGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.18, 'rgba(255, 252, 240, 0.85)');
  grad.addColorStop(0.48, 'rgba(255, 245, 220, 0.25)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Realistic alpha-tested Nordic Fir pine bough frond texture (central woody twig + hundreds of fanning needles + frost tips).
 */
export function createPineFrondTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const ctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#000000';
  bCtx.fillRect(0, 0, w, h);

  ctx.clearRect(0, 0, w, h);

  // Draw central woody stem & side sub-twigs
  const drawBranchlet = (
    ox: number,
    oy: number,
    angle: number,
    len: number,
    needleCount: number,
    needleLen: number
  ) => {
    const ex = ox + Math.cos(angle) * len;
    const ey = oy + Math.sin(angle) * len;

    // Needle clusters fanning along both sides of the twig
    for (let i = 0; i < needleCount; i++) {
      const t = i / needleCount;
      const bx = ox + (ex - ox) * t;
      const by = oy + (ey - oy) * t;
      const taper = (1 - t * 0.45) * (0.75 + 0.25 * Math.sin(t * Math.PI));

      for (const side of [-1, 1]) {
        const spread = side * (0.42 + (Math.random() - 0.5) * 0.22);
        const nAng = angle + spread;
        const nL = needleLen * taper * (0.82 + Math.random() * 0.36);
        const nx = bx + Math.cos(nAng) * nL;
        const ny = by + Math.sin(nAng) * nL;

        const isFrosted = t > 0.72 && Math.random() > 0.45;
        const grad = ctx.createLinearGradient(bx, by, nx, ny);
        grad.addColorStop(0, '#0a291c');
        grad.addColorStop(0.55, '#134e35');
        grad.addColorStop(1, isFrosted ? '#cfe8ec' : '#1f6f4a');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        bCtx.strokeStyle = isFrosted ? '#ffffff' : '#9ca3af';
        bCtx.lineWidth = 2.2;
        bCtx.beginPath();
        bCtx.moveTo(bx, by);
        bCtx.lineTo(nx, ny);
        bCtx.stroke();
      }
    }

    // Woody twig spine
    ctx.strokeStyle = '#3b2414';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  };

  // Main central frond + 4 angled lateral branchlets
  drawBranchlet(128, 246, -Math.PI / 2, 215, 78, 42);
  drawBranchlet(128, 200, -Math.PI / 2 - 0.52, 130, 44, 30);
  drawBranchlet(128, 200, -Math.PI / 2 + 0.52, 130, 44, 30);
  drawBranchlet(128, 135, -Math.PI / 2 - 0.46, 95, 34, 24);
  drawBranchlet(128, 135, -Math.PI / 2 + 0.46, 95, 34, 24);

  // Soft realistic snow powder clinging naturally to the outer branchlet tips (zero extra draw calls!)
  const snowTufts = [
    [128, 46, 36, 20],
    [94, 76, 30, 17],
    [162, 76, 30, 17],
    [66, 118, 26, 15],
    [190, 118, 26, 15],
    [128, 92, 32, 15],
  ];
  snowTufts.forEach(([sx, sy, rx, ry]) => {
    const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, rx);
    sg.addColorStop(0, 'rgba(244, 249, 255, 0.92)');
    sg.addColorStop(0.58, 'rgba(220, 238, 255, 0.58)');
    sg.addColorStop(1, 'rgba(220, 238, 255, 0)');
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  // Scalar bump map keeps default linear color space
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Realistic dual-scale snow bump & micro-glitter roughness maps:
 * - Soft wind-swept snowdrift ripples (sastrugi) + fine powdery grain
 * - Tiny specular ice-crystal micro-facets so snow subtly sparkles under moonlight & lanterns!
 */
export function createSnowDetailMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const ny = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * Math.PI * 2;
      // Seamless tileable wind-carved snow ripples + powdery micro-grain
      const wave1 = Math.sin(nx * 2 + Math.sin(ny * 2) * 0.9) * 0.5 + 0.5;
      const wave2 = Math.sin(nx * 5 - ny * 3 + Math.cos(nx * 3) * 0.7) * 0.5 + 0.5;
      const grain = Math.random();
      const sparkle = grain > 0.986 ? 255 : 0;
      const val = Math.min(
        255,
        Math.floor(110 + wave1 * 56 + wave2 * 32 + grain * 36 + sparkle * 0.5)
      );
      const idx = (y * size + x) * 4;
      d[idx] = val;
      d[idx + 1] = val;
      d[idx + 2] = val;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 2x2 high-resolution Snowflake Crystal Atlas (4 natural snowflake silhouettes:
 * 2 branched hexagonal dendrites, 1 soft star crystal, 1 organic fluffy snow clumping puff)
 * for photorealistic GPU-rendered falling snow!
 */
export function createSnowflakeAtlasTexture(): THREE.CanvasTexture {
  const size = 512;
  const cell = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const drawDendrite = (cx: number, cy: number, r: number, branchStyle: number) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Subtle soft icy glow core behind crisp crystal arms
    const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.95);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    coreGrad.addColorStop(0.32, 'rgba(235, 246, 255, 0.34)');
    coreGrad.addColorStop(1, 'rgba(220, 240, 255, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.lineCap = 'round';

    for (let arm = 0; arm < 6; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI) / 3);

      // Main hexagonal spine
      ctx.lineWidth = branchStyle === 0 ? 5.5 : 4.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.86);
      ctx.stroke();

      // Delicate V-shaped ice crystal side-branches
      const tiers = branchStyle === 0 ? [0.36, 0.62, 0.78] : [0.3, 0.56];
      tiers.forEach((t, ti) => {
        const y = -r * 0.86 * t;
        const bLen = r * (0.28 - ti * 0.065);
        ctx.lineWidth = Math.max(2.2, 4.2 - ti * 0.9);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(-bLen * 0.78, y - bLen * 0.62);
        ctx.moveTo(0, y);
        ctx.lineTo(bLen * 0.78, y - bLen * 0.62);
        ctx.stroke();
      });

      // Tiny crystalline diamond tip on variant 1
      if (branchStyle === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(0, -r * 0.86, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Center hexagonal ice plate
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * (r * 0.16);
      const py = Math.sin(a) * (r * 0.16);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Cell (0,0): Classic intricate 6-point winter dendrite
  drawDendrite(cell * 0.5, cell * 0.5, cell * 0.42, 0);
  // Cell (1,0): Delicate star-tipped frost crystal
  drawDendrite(cell * 1.5, cell * 0.5, cell * 0.4, 1);

  // Cell (0,1): Organic fluffy clumped snow-puff (multiple overlapping soft cotton flakes — super realistic!)
  {
    const cx = cell * 0.5;
    const cy = cell * 1.5;
    const blobs = [
      { dx: 0, dy: 0, r: 44, a: 0.92 },
      { dx: -24, dy: -12, r: 30, a: 0.78 },
      { dx: 22, dy: -16, r: 28, a: 0.75 },
      { dx: 18, dy: 20, r: 32, a: 0.8 },
      { dx: -20, dy: 18, r: 26, a: 0.72 },
      { dx: 4, dy: -28, r: 22, a: 0.65 },
    ];
    blobs.forEach((b) => {
      const g = ctx.createRadialGradient(cx + b.dx, cy + b.dy, 2, cx + b.dx, cy + b.dy, b.r);
      g.addColorStop(0, `rgba(255, 255, 255, ${b.a})`);
      g.addColorStop(0.55, `rgba(240, 248, 255, ${b.a * 0.55})`);
      g.addColorStop(1, 'rgba(224, 242, 254, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx + b.dx, cy + b.dy, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Cell (1,1): Soft feathered crystalline ice plate (irregular subtle powder flake)
  {
    const cx = cell * 1.5;
    const cy = cell * 1.5;
    const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, 62);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    g.addColorStop(0.38, 'rgba(245, 250, 255, 0.68)');
    g.addColorStop(0.72, 'rgba(224, 242, 254, 0.22)');
    g.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 60, 48, 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Subtle embossed diamond/filigree bump texture for luxury ornaments & brushed bells (scalar -> linear).
 */
export function createOrnamentFiligreeBumpMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle brushed metal horizontal micro-lines
  for (let y = 0; y < size; y += 2) {
    const v = 120 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Ornate equatorial scrollwork band
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 108);
  ctx.lineTo(size, 108);
  ctx.moveTo(0, 148);
  ctx.lineTo(size, 148);
  ctx.stroke();

  for (let x = 0; x < size; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 128);
    ctx.lineTo(x + 16, 113);
    ctx.lineTo(x + 32, 128);
    ctx.lineTo(x + 16, 143);
    ctx.closePath();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Realistic cratered lunar albedo texture (sRGB) for the winter full moon.
 */
export function createMoonTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Soft lunar limb darkening + maria patches for astronomical depth
  const limb = ctx.createRadialGradient(120, 120, 30, 128, 128, 128);
  limb.addColorStop(0, '#fffdf2');
  limb.addColorStop(0.75, '#f6efd9');
  limb.addColorStop(1, '#d6ceb4');
  ctx.fillStyle = limb;
  ctx.fillRect(0, 0, size, size);

  const patches = [
    { x: 88, y: 92, r: 48, a: 0.28 },
    { x: 158, y: 112, r: 54, a: 0.25 },
    { x: 118, y: 162, r: 40, a: 0.22 },
    { x: 68, y: 148, r: 30, a: 0.2 },
    { x: 144, y: 68, r: 26, a: 0.18 },
    { x: 176, y: 166, r: 24, a: 0.16 },
  ];
  patches.forEach((p) => {
    const g = ctx.createRadialGradient(p.x, p.y, 3, p.x, p.y, p.r);
    g.addColorStop(0, `rgba(100, 116, 139, ${p.a})`);
    g.addColorStop(0.6, `rgba(120, 134, 155, ${p.a * 0.55})`);
    g.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
