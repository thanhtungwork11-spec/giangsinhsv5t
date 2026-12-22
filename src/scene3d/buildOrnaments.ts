import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrnamentType } from '../types';

let sharedFiligreeBump: THREE.Texture | null = null;
let sharedGlowSpriteTex: THREE.Texture | null = null;

export type GiftWrapVariant = 'white-stars' | 'green-snowflakes' | 'red-stars' | 'red-dots';

interface GiftWrapMaterials {
  boxMat: THREE.MeshPhysicalMaterial;
  ribbonMat: THREE.MeshPhysicalMaterial;
}

let giftWrapPool: Record<GiftWrapVariant, GiftWrapMaterials> | null = null;

/**
 * Generates crisp seamless PBR wrapping-paper textures & satin ribbon materials modeled directly
 * after the user's Christmas_Gifts_BaseColor.png reference for ground & sleigh presents.
 */
function getGiftWrapMaterials(variant: GiftWrapVariant): GiftWrapMaterials {
  if (giftWrapPool) return giftWrapPool[variant];

  const paperBumpC = document.createElement('canvas');
  paperBumpC.width = 256;
  paperBumpC.height = 256;
  const pbctx = paperBumpC.getContext('2d')!;
  pbctx.fillStyle = '#808080';
  pbctx.fillRect(0, 0, 256, 256);
  let pSeed = 3319;
  const pRand = () => {
    pSeed = (pSeed * 1664525 + 1013904223) >>> 0;
    return pSeed / 4294967296;
  };
  for (let i = 0; i < 900; i++) {
    pbctx.fillStyle = pRand() > 0.5 ? '#969696' : '#6c6c6c';
    pbctx.fillRect(pRand() * 256, pRand() * 256, 1 + pRand() * 3, 1 + pRand() * 2);
  }
  const paperBump = new THREE.CanvasTexture(paperBumpC);
  paperBump.wrapS = THREE.RepeatWrapping;
  paperBump.wrapT = THREE.RepeatWrapping;
  paperBump.repeat.set(2, 2);
  paperBump.needsUpdate = true;

  const drawStar5 = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    color: string
  ) => {
    const innerR = outerR * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  const drawSnowflake6 = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    color: string
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(-r * 0.28, -r * 0.58);
      ctx.lineTo(0, -r * 0.42);
      ctx.lineTo(r * 0.28, -r * 0.58);
      ctx.stroke();
    }
    ctx.restore();
  };

  const makeWrapTex = (drawFn: (ctx: CanvasRenderingContext2D, S: number) => void) => {
    const S = 512;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d')!;
    drawFn(ctx, S);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  const whiteStarsTex = makeWrapTex((ctx, S) => {
    ctx.fillStyle = '#fbfaf8';
    ctx.fillRect(0, 0, S, S);
    const step = S / 6;
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const ox = (row % 2) * (step * 0.5);
        const x = (col * step + ox + step * 0.25) % S;
        const y = row * step + step * 0.5;
        drawStar5(ctx, x, y, 16, '#d61922');
      }
    }
  });

  const greenSnowTex = makeWrapTex((ctx, S) => {
    ctx.fillStyle = '#0d5e21';
    ctx.fillRect(0, 0, S, S);
    const step = S / 5;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const ox = (row % 2) * (step * 0.5);
        const x = (col * step + ox + step * 0.25) % S;
        const y = row * step + step * 0.5;
        drawSnowflake6(ctx, x, y, 16, '#f8fafc');
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc((x + step * 0.5) % S, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  const redStarsTex = makeWrapTex((ctx, S) => {
    ctx.fillStyle = '#b41219';
    ctx.fillRect(0, 0, S, S);
    const step = S / 6;
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 6; col++) {
        const ox = (row % 2) * (step * 0.5);
        const x = (col * step + ox + step * 0.25) % S;
        const y = row * step + step * 0.5;
        drawStar5(ctx, x, y, 17, '#e82931');
      }
    }
  });

  const redDotsTex = makeWrapTex((ctx, S) => {
    ctx.fillStyle = '#bd141c';
    ctx.fillRect(0, 0, S, S);
    const step = S / 8;
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const ox = (row % 2) * (step * 0.5);
        const x = (col * step + ox + step * 0.25) % S;
        const y = row * step + step * 0.5;
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.arc(x, y, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  const crimsonRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xd41720,
    emissive: 0x45080c,
    emissiveIntensity: 0.22,
    metalness: 0.32,
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    sheen: 0.9,
    sheenColor: new THREE.Color(0xff99a0),
  });

  const forestRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x116b25,
    emissive: 0x062c11,
    emissiveIntensity: 0.22,
    metalness: 0.34,
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
    sheen: 0.85,
    sheenColor: new THREE.Color(0x86efac),
  });

  const makeBoxMat = (map: THREE.CanvasTexture, emissiveHex: number) =>
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map,
      bumpMap: paperBump,
      bumpScale: 0.006,
      emissive: emissiveHex,
      emissiveIntensity: 0.18,
      roughness: 0.48,
      metalness: 0.04,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xffffff),
      sheenRoughness: 0.55,
    });

  giftWrapPool = {
    'white-stars': {
      boxMat: makeBoxMat(whiteStarsTex, 0x382828),
      ribbonMat: crimsonRibbonMat,
    },
    'green-snowflakes': {
      boxMat: makeBoxMat(greenSnowTex, 0x082610),
      ribbonMat: crimsonRibbonMat,
    },
    'red-stars': {
      boxMat: makeBoxMat(redStarsTex, 0x3b090d),
      ribbonMat: forestRibbonMat,
    },
    'red-dots': {
      boxMat: makeBoxMat(redDotsTex, 0x3b090d),
      ribbonMat: forestRibbonMat,
    },
  };

  return giftWrapPool[variant];
}

/**
 * Generates high-resolution handmade cotton/kraft/starry paper textures for the 4 distinct
 * miniature Christmas Wish Letters hanging on the tree (both front flap & stamped back face!).
 */
interface MiniLetterTextures {
  paperBump: THREE.CanvasTexture;
  creamFront: THREE.CanvasTexture;
  giftFront: THREE.CanvasTexture;
  kraftFront: THREE.CanvasTexture;
  cosmicFront: THREE.CanvasTexture;
  stampedBack: THREE.CanvasTexture;
  gingerbreadMap: THREE.CanvasTexture;
}

function createMiniLetterTextures(): MiniLetterTextures {
  const W = 512;
  const H = 360;
  let seed = 9921;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Shared handmade cotton stationery grain bump map (NoColorSpace)
  const bumpC = document.createElement('canvas');
  bumpC.width = 256;
  bumpC.height = 256;
  const bctx = bumpC.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    bctx.fillStyle = rand() > 0.5 ? '#9c9c9c' : '#646464';
    bctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 3, 1 + rand() * 2);
  }
  const paperBump = new THREE.CanvasTexture(bumpC);
  paperBump.wrapS = THREE.RepeatWrapping;
  paperBump.wrapT = THREE.RepeatWrapping;
  paperBump.needsUpdate = true;

  const drawAirmailBorder = (
    ctx: CanvasRenderingContext2D,
    colA: string,
    colB: string,
    thickness = 15
  ) => {
    ctx.save();
    ctx.lineWidth = thickness;
    ctx.strokeStyle = colA;
    ctx.setLineDash([18, 18]);
    ctx.strokeRect(thickness / 2, thickness / 2, W - thickness, H - thickness);
    ctx.strokeStyle = colB;
    ctx.lineDashOffset = 18;
    ctx.strokeRect(thickness / 2, thickness / 2, W - thickness, H - thickness);
    ctx.restore();
  };

  const drawEnvelopeFold = (ctx: CanvasRenderingContext2D, strokeCol: string, shadowCol: string) => {
    // Lower pocket fold creases
    ctx.strokeStyle = shadowCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, H - 18);
    ctx.lineTo(W / 2, H * 0.46);
    ctx.lineTo(W - 18, H - 18);
    ctx.stroke();

    // Soft shadow under triangular upper flap
    ctx.fillStyle = 'rgba(20, 10, 4, 0.14)';
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(W / 2, H * 0.59);
    ctx.lineTo(W - 16, 16);
    ctx.closePath();
    ctx.fill();

    // Crisp upper triangular flap outline
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(W / 2, H * 0.56);
    ctx.lineTo(W - 16, 16);
    ctx.stroke();
  };

  const drawSnowflake = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, col: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(-r * 0.3, -r * 0.56);
      ctx.lineTo(0, -r * 0.4);
      ctx.lineTo(r * 0.3, -r * 0.56);
      ctx.stroke();
    }
    ctx.restore();
  };

  const makeColorTex = (drawFn: (ctx: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d')!;
    drawFn(ctx);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  // 1. Vintage Cream Parchment Envelope ("Thư Sáp Đỏ & Tầm Gửi")
  const creamFront = makeColorTex((ctx) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fffef8');
    g.addColorStop(0.55, '#fbf1db');
    g.addColorStop(1, '#f2dfb8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    drawAirmailBorder(ctx, '#c81e2b', '#15803d', 14);
    ctx.strokeStyle = 'rgba(180, 128, 60, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    drawEnvelopeFold(ctx, '#b9833a', 'rgba(146, 94, 38, 0.32)');
    drawSnowflake(ctx, 84, H - 72, 16, 'rgba(185, 28, 28, 0.25)');
    drawSnowflake(ctx, W - 84, H - 72, 16, 'rgba(21, 128, 61, 0.28)');
  });

  // 2. Festive Tinted Gift-Ribbon Envelope ("Thư Kẹo Gậy & Nơ Quà" — white-base tinted by wish theme!)
  const giftFront = makeColorTex((ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f7f4f0');
    g.addColorStop(1, '#ddd4c8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Delicate white falling polka snow pattern across the colored envelope
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    for (let r = 0; r < 6; r++) {
      for (let col = 0; col < 8; col++) {
        ctx.beginPath();
        ctx.arc(32 + col * 64 + (r % 2) * 32, 30 + r * 60, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.8)';
    ctx.lineWidth = 5;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    drawEnvelopeFold(ctx, 'rgba(255, 250, 235, 0.9)', 'rgba(255, 255, 255, 0.38)');
  });

  // 3. Warm Rustic Nordic Kraft Envelope ("Thư Chuông & Bánh Gừng")
  const kraftFront = makeColorTex((ctx) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#dfb582');
    g.addColorStop(0.55, '#c9965d');
    g.addColorStop(1, '#ad7842');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Warm kraft wood-pulp fibers
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(92,50,18,0.14)' : 'rgba(255,244,225,0.16)';
      ctx.fillRect(rand() * W, rand() * H, 2 + rand() * 8, 1.5);
    }
    // White hand-stitched Nordic dashed border
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]);
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.setLineDash([]);
    drawEnvelopeFold(ctx, '#fff7ed', 'rgba(92, 50, 18, 0.35)');
    drawSnowflake(ctx, 88, H - 76, 20, 'rgba(255, 252, 244, 0.72)');
    drawSnowflake(ctx, W - 94, 96, 15, 'rgba(255, 252, 244, 0.65)');
  });

  // 4. Cosmic UET-5SS Starlight Envelope ("Thư Sao 5SS & Mũ Noel")
  const cosmicFront = makeColorTex((ctx) => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#092458');
    g.addColorStop(0.5, '#0b3c7d');
    g.addColorStop(1, '#1a1e57');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // White & ice-blue winter border
    drawAirmailBorder(ctx, '#ffffff', '#38bdf8', 12);
    // Twinkling stars & 5 SV5T colorful star dots
    const fiveCols = ['#fde047', '#7dd3fc', '#86efac', '#fda4af', '#d8b4fe'];
    fiveCols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(146 + i * 55, H - 56, 6.5, 0, Math.PI * 2);
      ctx.fill();
    });
    for (let s = 0; s < 36; s++) {
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.beginPath();
      ctx.arc(28 + rand() * (W - 56), 28 + rand() * (H - 56), 1.5 + rand() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    drawSnowflake(ctx, 84, H - 84, 18, 'rgba(224, 242, 254, 0.68)');
    drawSnowflake(ctx, W - 84, H - 84, 18, 'rgba(224, 242, 254, 0.68)');
    drawEnvelopeFold(ctx, '#bae6fd', 'rgba(186, 230, 253, 0.35)');
  });

  // Stamped Reverse Address Face (visible whenever hanging letters twist in the breeze!)
  const stampedBack = makeColorTex((ctx) => {
    ctx.fillStyle = '#fffdf6';
    ctx.fillRect(0, 0, W, H);
    drawAirmailBorder(ctx, '#c81e2b', '#15803d', 12);
    // Miniature festive postage stamp at top-right
    ctx.fillStyle = '#0b3c7d';
    ctx.fillRect(W - 112, 34, 72, 84);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(W - 116, 30, 80, 92);
    ctx.setLineDash([]);
    drawSnowflake(ctx, W - 76, 76, 18, '#fef08a');
    // Address ink lines in center
    ctx.fillStyle = '#7c2d12';
    ctx.font = 'italic 700 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Gửi Cây Thông 5SS', W / 2 - 20, H * 0.52);
    ctx.fillStyle = 'rgba(146, 94, 38, 0.45)';
    ctx.fillRect(108, H * 0.64, 260, 4);
    ctx.fillRect(138, H * 0.74, 200, 4);
  });

  // Baked Gingerbread Cookie texture for the mini charm on Kraft Letter
  const gbC = document.createElement('canvas');
  gbC.width = 128;
  gbC.height = 128;
  const gctx = gbC.getContext('2d')!;
  gctx.fillStyle = '#b97336';
  gctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    gctx.fillStyle = rand() > 0.45 ? 'rgba(118,58,18,0.34)' : 'rgba(232,175,112,0.34)';
    gctx.beginPath();
    gctx.arc(rand() * 128, rand() * 128, 1 + rand() * 2, 0, Math.PI * 2);
    gctx.fill();
  }
  const gingerbreadMap = new THREE.CanvasTexture(gbC);
  gingerbreadMap.colorSpace = THREE.SRGBColorSpace;
  gingerbreadMap.needsUpdate = true;

  return {
    paperBump,
    creamFront,
    giftFront,
    kraftFront,
    cosmicFront,
    stampedBack,
    gingerbreadMap,
  };
}

/**
 * Builds a true 3D diamond-faceted 5-pointed star BufferGeometry (for Hero Tree Star Topper & 5SS Letter Seal).
 */
export function createFacetedDiamondStarGeometry(
  outerRadius: number,
  innerRadius: number,
  ridgeThickness: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];

  const ring: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / 5 + Math.PI / 2;
    ring.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  }

  const frontApex = [0, 0, ridgeThickness];
  const backApex = [0, 0, -ridgeThickness];

  const pushTri = (a: number[], b: number[], c: number[]) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(
      a[0] / (outerRadius * 2) + 0.5,
      a[1] / (outerRadius * 2) + 0.5,
      b[0] / (outerRadius * 2) + 0.5,
      b[1] / (outerRadius * 2) + 0.5,
      c[0] / (outerRadius * 2) + 0.5,
      c[1] / (outerRadius * 2) + 0.5
    );
  };

  for (let i = 0; i < 10; i++) {
    const curr = [ring[i].x, ring[i].y, 0];
    const next = [ring[(i + 1) % 10].x, ring[(i + 1) % 10].y, 0];
    pushTri(frontApex, curr, next);
    pushTri(backApex, next, curr);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

interface SharedOrnamentPool {
  letterTex: MiniLetterTextures;
  agedBronzeMat: THREE.MeshStandardMaterial;
  twineMat: THREE.MeshStandardMaterial;
  brushedGoldMat: THREE.MeshPhysicalMaterial;
  feltCrimsonMat: THREE.MeshPhysicalMaterial;
  creamWoolMat: THREE.MeshStandardMaterial;
  icingWhiteMat: THREE.MeshStandardMaterial;
  candyRedMat: THREE.MeshStandardMaterial;
  leafMat: THREE.MeshStandardMaterial;
  berryMat: THREE.MeshStandardMaterial;
  woodPinMat: THREE.MeshStandardMaterial;
  gingerbreadMat: THREE.MeshStandardMaterial;
  stampedBackMat: THREE.MeshStandardMaterial;
  creamFrontMat: THREE.MeshStandardMaterial;
  kraftFrontMat: THREE.MeshStandardMaterial;
  cosmicFrontMat: THREE.MeshStandardMaterial;
  hitMat: THREE.MeshBasicMaterial;
  // Stationary spruce twig + swinging brass hook at (0, 0, 0)
  twigStemGeom: THREE.CylinderGeometry;
  twigNeedleGeom: THREE.ConeGeometry;
  twigBarkMat: THREE.MeshStandardMaterial;
  branchHookGeom: THREE.TubeGeometry;
  branchClaspGeom: THREE.TorusGeometry;
  hangCordGeom: THREE.CylinderGeometry;
  hitGeom: THREE.SphereGeometry;
  // Miniature Christmas Envelope Body & Front/Back Faces
  envBodyGeom: RoundedBoxGeometry;
  envFaceGeom: THREE.PlaneGeometry;
  peekNoteGeom: RoundedBoxGeometry;
  clothespinGeom: RoundedBoxGeometry;
  // 3D Decorative Charms attached to the 4 letter variants
  waxSealDiskGeom: THREE.CylinderGeometry;
  waxStarGeom: THREE.BufferGeometry;
  envRibHGeom: RoundedBoxGeometry;
  envRibVGeom: RoundedBoxGeometry;
  bowLoopGeom: THREE.TorusGeometry;
  bowKnotGeom: RoundedBoxGeometry;
  leafGeom: THREE.SphereGeometry;
  berryGeom: THREE.SphereGeometry;
  candyStemGeom: THREE.TubeGeometry;
  candyStripeGeom: THREE.TorusGeometry;
  miniBellGeom: THREE.SphereGeometry;
  miniBellRimGeom: THREE.TorusGeometry;
  gbHeadGeom: THREE.SphereGeometry;
  gbBodyGeom: RoundedBoxGeometry;
  gbLimbGeom: THREE.CapsuleGeometry;
  gbButtonGeom: THREE.SphereGeometry;
  miniHatConeGeom: THREE.ConeGeometry;
  miniHatBrimGeom: THREE.TorusGeometry;
  miniPomGeom: THREE.SphereGeometry;
  woodDropBeadGeom: THREE.SphereGeometry;
  // Ground & Sleigh Wrapped Present Box geometries (asHangingOrnament = false)
  giftBodyGeom: RoundedBoxGeometry;
  giftLidGeom: RoundedBoxGeometry;
  giftRibB1Geom: RoundedBoxGeometry;
  giftRibB2Geom: RoundedBoxGeometry;
  giftRibL1Geom: RoundedBoxGeometry;
  giftRibL2Geom: RoundedBoxGeometry;
  giftLoopGeom: THREE.TorusGeometry;
  giftPearlGeom: THREE.SphereGeometry;
}

let pool: SharedOrnamentPool | null = null;

export function setSharedOrnamentBumpMap(tex: THREE.Texture): void {
  sharedFiligreeBump = tex;
  if (pool) {
    pool.brushedGoldMat.bumpMap = tex;
    pool.brushedGoldMat.needsUpdate = true;
  }
}

export function setSharedOrnamentGlowTexture(tex: THREE.Texture): void {
  sharedGlowSpriteTex = tex;
}

function getPool(): SharedOrnamentPool {
  if (pool) return pool;

  const letterTex = createMiniLetterTextures();

  const agedBronzeMat = new THREE.MeshStandardMaterial({
    color: 0xd4a456,
    roughness: 0.46,
    metalness: 0.72,
  });

  const twineMat = new THREE.MeshStandardMaterial({
    color: 0xf1dfc0,
    roughness: 0.9,
    metalness: 0.0,
  });

  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    emissive: 0x92400e,
    emissiveIntensity: 0.34,
    metalness: 0.86,
    roughness: 0.26,
    bumpMap: sharedFiligreeBump,
    bumpScale: 0.004,
  });

  const feltCrimsonMat = new THREE.MeshPhysicalMaterial({
    color: 0xc82238,
    emissive: 0x4c0914,
    emissiveIntensity: 0.25,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.55,
  });

  const creamWoolMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    emissive: 0x3b3224,
    emissiveIntensity: 0.16,
    roughness: 0.9,
    metalness: 0.0,
  });

  const icingWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf9,
    roughness: 0.42,
    metalness: 0.0,
  });

  const candyRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x5c0c0c,
    emissiveIntensity: 0.22,
    roughness: 0.35,
    metalness: 0.02,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.75,
    metalness: 0.0,
  });

  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x6b1212,
    emissiveIntensity: 0.3,
    roughness: 0.3,
    metalness: 0.04,
  });

  const woodPinMat = new THREE.MeshStandardMaterial({
    color: 0xc68e53,
    roughness: 0.76,
    metalness: 0.0,
  });

  const gingerbreadMat = new THREE.MeshStandardMaterial({
    color: 0xd98a45,
    map: letterTex.gingerbreadMap,
    emissive: 0x4d2508,
    emissiveIntensity: 0.22,
    roughness: 0.9,
    metalness: 0.0,
  });

  const stampedBackMat = new THREE.MeshStandardMaterial({
    map: letterTex.stampedBack,
    bumpMap: letterTex.paperBump,
    bumpScale: 0.008,
    emissive: 0x3d3222,
    emissiveIntensity: 0.22,
    roughness: 0.78,
    metalness: 0.0,
  });

  const creamFrontMat = new THREE.MeshStandardMaterial({
    map: letterTex.creamFront,
    bumpMap: letterTex.paperBump,
    bumpScale: 0.009,
    emissive: 0x453520,
    emissiveIntensity: 0.26,
    roughness: 0.76,
    metalness: 0.0,
  });

  const kraftFrontMat = new THREE.MeshStandardMaterial({
    map: letterTex.kraftFront,
    bumpMap: letterTex.paperBump,
    bumpScale: 0.012,
    emissive: 0x4d3115,
    emissiveIntensity: 0.28,
    roughness: 0.84,
    metalness: 0.0,
  });

  const cosmicFrontMat = new THREE.MeshStandardMaterial({
    map: letterTex.cosmicFront,
    bumpMap: letterTex.paperBump,
    bumpScale: 0.008,
    emissive: 0x10306b,
    emissiveIntensity: 0.55,
    roughness: 0.65,
    metalness: 0.08,
  });

  const twigBarkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.92,
    metalness: 0.0,
  });

  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const twigStemGeom = new THREE.CylinderGeometry(0.011, 0.022, 0.34, 6);
  twigStemGeom.rotateX(Math.PI / 2);
  twigStemGeom.translate(0, 0.014, -0.16);

  const twigNeedleGeom = new THREE.ConeGeometry(0.055, 0.24, 6);
  twigNeedleGeom.rotateX(-Math.PI / 2);
  twigNeedleGeom.translate(0, 0.018, -0.18);

  const branchHookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.022, 0.028, -0.026),
    new THREE.Vector3(0, 0.042, 0),
    new THREE.Vector3(0.018, 0.012, 0.014),
    new THREE.Vector3(0, -0.036, 0),
    new THREE.Vector3(0, -0.092, 0),
  ]);

  const candyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.1, 0),
    new THREE.Vector3(0, 0.075, 0),
    new THREE.Vector3(0.024, 0.125, 0),
    new THREE.Vector3(0.064, 0.122, 0),
    new THREE.Vector3(0.078, 0.088, 0),
  ]);

  const bowLoopGeom = new THREE.TorusGeometry(0.046, 0.018, 8, 16);
  bowLoopGeom.scale(1.22, 0.82, 0.72);

  const leafGeom = new THREE.SphereGeometry(0.042, 8, 6);
  leafGeom.scale(1.45, 0.34, 0.75);

  // Miniature envelope dimensions (crisp, clearly readable on tree without clutter!)
  const envW = 0.39;
  const envH = 0.275;
  const envD = 0.042;

  pool = {
    letterTex,
    agedBronzeMat,
    twineMat,
    brushedGoldMat,
    feltCrimsonMat,
    creamWoolMat,
    icingWhiteMat,
    candyRedMat,
    leafMat,
    berryMat,
    woodPinMat,
    gingerbreadMat,
    stampedBackMat,
    creamFrontMat,
    kraftFrontMat,
    cosmicFrontMat,
    hitMat,
    twigStemGeom,
    twigNeedleGeom,
    twigBarkMat,
    branchHookGeom: new THREE.TubeGeometry(branchHookCurve, 12, 0.0095, 6, false),
    branchClaspGeom: new THREE.TorusGeometry(0.034, 0.0085, 6, 14),
    hangCordGeom: new THREE.CylinderGeometry(0.008, 0.008, 0.095, 6),
    hitGeom: new THREE.SphereGeometry(0.36, 8, 8),
    envBodyGeom: new RoundedBoxGeometry(envW, envH, envD, 2, 0.01),
    envFaceGeom: new THREE.PlaneGeometry(envW - 0.012, envH - 0.012),
    peekNoteGeom: new RoundedBoxGeometry(envW * 0.78, 0.065, 0.018, 2, 0.005),
    clothespinGeom: new RoundedBoxGeometry(0.036, 0.095, 0.058, 2, 0.008),
    waxSealDiskGeom: new THREE.CylinderGeometry(0.052, 0.056, 0.018, 14),
    waxStarGeom: createFacetedDiamondStarGeometry(0.068, 0.03, 0.02),
    envRibHGeom: new RoundedBoxGeometry(envW + 0.01, 0.034, envD + 0.01, 2, 0.005),
    envRibVGeom: new RoundedBoxGeometry(0.034, envH + 0.01, envD + 0.01, 2, 0.005),
    bowLoopGeom,
    bowKnotGeom: new RoundedBoxGeometry(0.036, 0.034, 0.036, 2, 0.01),
    leafGeom,
    berryGeom: new THREE.SphereGeometry(0.019, 8, 8),
    candyStemGeom: new THREE.TubeGeometry(candyCurve, 16, 0.019, 8, false),
    candyStripeGeom: new THREE.TorusGeometry(0.02, 0.0055, 6, 10),
    miniBellGeom: new THREE.SphereGeometry(0.055, 12, 10),
    miniBellRimGeom: new THREE.TorusGeometry(0.055, 0.012, 6, 14),
    gbHeadGeom: new THREE.SphereGeometry(0.048, 12, 10),
    gbBodyGeom: new RoundedBoxGeometry(0.082, 0.088, 0.032, 2, 0.012),
    gbLimbGeom: new THREE.CapsuleGeometry(0.017, 0.032, 4, 8),
    gbButtonGeom: new THREE.SphereGeometry(0.01, 6, 6),
    miniHatConeGeom: new THREE.ConeGeometry(0.068, 0.135, 14),
    miniHatBrimGeom: new THREE.TorusGeometry(0.068, 0.021, 8, 18),
    miniPomGeom: new THREE.SphereGeometry(0.025, 10, 10),
    woodDropBeadGeom: new THREE.SphereGeometry(0.034, 10, 8),
    giftBodyGeom: new RoundedBoxGeometry(0.27, 0.22, 0.27, 3, 0.024),
    giftLidGeom: new RoundedBoxGeometry(0.295, 0.072, 0.295, 3, 0.02),
    giftRibB1Geom: new RoundedBoxGeometry(0.278, 0.224, 0.052, 2, 0.008),
    giftRibB2Geom: new RoundedBoxGeometry(0.052, 0.224, 0.278, 2, 0.008),
    giftRibL1Geom: new RoundedBoxGeometry(0.303, 0.078, 0.056, 2, 0.008),
    giftRibL2Geom: new RoundedBoxGeometry(0.056, 0.078, 0.303, 2, 0.008),
    giftLoopGeom: new THREE.TorusGeometry(0.048, 0.015, 8, 16),
    giftPearlGeom: new THREE.SphereGeometry(0.026, 10, 10),
  };

  return pool;
}

function buildMiniBow(p: SharedOrnamentPool): THREE.Group {
  const bow = new THREE.Group();
  const l = new THREE.Mesh(p.bowLoopGeom, p.feltCrimsonMat);
  l.position.set(-0.044, 0.006, 0);
  l.rotation.set(0, 0.16, 0.28);
  const r = new THREE.Mesh(p.bowLoopGeom, p.feltCrimsonMat);
  r.position.set(0.044, 0.006, 0);
  r.rotation.set(0, -0.16, -0.28);
  const k = new THREE.Mesh(p.bowKnotGeom, p.feltCrimsonMat);
  k.position.set(0, 0.005, 0.006);
  bow.add(l, r, k);
  return bow;
}

function buildMiniHollyCluster(p: SharedOrnamentPool): THREE.Group {
  const g = new THREE.Group();
  const l1 = new THREE.Mesh(p.leafGeom, p.leafMat);
  l1.position.set(-0.042, 0.015, 0);
  l1.rotation.set(0.15, 0.25, 0.45);
  const l2 = new THREE.Mesh(p.leafGeom, p.leafMat);
  l2.position.set(0.042, 0.015, 0);
  l2.rotation.set(0.15, -0.25, -0.45);
  const b1 = new THREE.Mesh(p.berryGeom, p.berryMat);
  b1.position.set(0, 0.02, 0.018);
  const b2 = new THREE.Mesh(p.berryGeom, p.berryMat);
  b2.position.set(-0.02, 0.005, 0.018);
  const b3 = new THREE.Mesh(p.berryGeom, p.berryMat);
  b3.position.set(0.02, 0.005, 0.018);
  g.add(l1, l2, b1, b2, b3);
  return g;
}

function buildMiniCandyCane(p: SharedOrnamentPool): THREE.Group {
  const cane = new THREE.Group();
  const stem = new THREE.Mesh(p.candyStemGeom, p.icingWhiteMat);
  cane.add(stem);
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(p.candyStripeGeom, p.candyRedMat);
    stripe.position.set(0, -0.075 + i * 0.036, 0);
    stripe.rotation.set(Math.PI / 2 + 0.3, 0, 0.22);
    cane.add(stripe);
  }
  return cane;
}

function buildMiniGingerbread(p: SharedOrnamentPool): THREE.Group {
  const gb = new THREE.Group();
  const head = new THREE.Mesh(p.gbHeadGeom, p.gingerbreadMat);
  head.scale.set(1.06, 1.0, 0.46);
  head.position.set(0, 0.074, 0);
  const torso = new THREE.Mesh(p.gbBodyGeom, p.gingerbreadMat);
  torso.position.set(0, -0.008, 0);
  const armL = new THREE.Mesh(p.gbLimbGeom, p.gingerbreadMat);
  armL.position.set(-0.056, 0.012, 0);
  armL.rotation.z = 1.15;
  const armR = armL.clone();
  armR.position.x = 0.056;
  armR.rotation.z = -1.15;
  const legL = new THREE.Mesh(p.gbLimbGeom, p.gingerbreadMat);
  legL.position.set(-0.028, -0.066, 0);
  legL.rotation.z = -0.22;
  const legR = legL.clone();
  legR.position.x = 0.028;
  legR.rotation.z = 0.22;
  const eL = new THREE.Mesh(p.gbButtonGeom, p.icingWhiteMat);
  eL.position.set(-0.018, 0.082, 0.022);
  const eR = eL.clone();
  eR.position.x = 0.018;
  const btn1 = new THREE.Mesh(p.gbButtonGeom, p.candyRedMat);
  btn1.position.set(0, 0.01, 0.02);
  const btn2 = new THREE.Mesh(p.gbButtonGeom, p.leafMat);
  btn2.position.set(0, -0.02, 0.02);
  gb.add(head, torso, armL, armR, legL, legR, eL, eR, btn1, btn2);
  return gb;
}

const colorMaterialCache = new Map<string, THREE.Material>();

/**
 * Builds either:
 * - `asHangingOrnament === true`: One of 4 distinctly decorated miniature handcrafted Christmas Letters
 *   hanging cleanly from an outer spruce twig tip with stationary twig + swinging bronze hook at (0, 0, 0)
 *   and soft candlelit aura!
 * - `asHangingOrnament === false`: Patterned Christmas wrapped gift boxes for the tree skirt & Santa sleigh.
 */
export function buildAAAOrnamentMesh(
  type: OrnamentType,
  hexColor: string,
  emissiveHex: string,
  includeHitCollider = true,
  asHangingOrnament = true,
  giftWrapVariant?: GiftWrapVariant
): THREE.Group {
  const p = getPool();
  const root = new THREE.Group();
  const swingPivot = new THREE.Group();
  swingPivot.userData.isSwingPivot = true;
  const bodyContainer = new THREE.Group();
  const baseColor = new THREE.Color(hexColor);
  const glowColor = new THREE.Color(emissiveHex);

  // ==================== GROUND & SLEIGH WRAPPED PRESENTS ====================
  if (!asHangingOrnament) {
    const wrapOrder: GiftWrapVariant[] = ['white-stars', 'green-snowflakes', 'red-stars', 'red-dots'];
    const chosenVariant =
      giftWrapVariant ??
      wrapOrder[
        Math.abs(hexColor.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 0)) %
          wrapOrder.length
      ];
    const { boxMat, ribbonMat } = getGiftWrapMaterials(chosenVariant);

    const body = new THREE.Mesh(p.giftBodyGeom, boxMat);
    body.position.y = -0.02;
    body.castShadow = true;
    body.receiveShadow = true;
    const lid = new THREE.Mesh(p.giftLidGeom, boxMat);
    lid.position.y = 0.11;
    lid.castShadow = true;
    lid.receiveShadow = true;
    const ribBody1 = new THREE.Mesh(p.giftRibB1Geom, ribbonMat);
    ribBody1.position.y = -0.02;
    const ribBody2 = new THREE.Mesh(p.giftRibB2Geom, ribbonMat);
    ribBody2.position.y = -0.02;
    const ribLid1 = new THREE.Mesh(p.giftRibL1Geom, ribbonMat);
    ribLid1.position.y = 0.11;
    const ribLid2 = new THREE.Mesh(p.giftRibL2Geom, ribbonMat);
    ribLid2.position.y = 0.11;
    bodyContainer.add(body, lid, ribBody1, ribBody2, ribLid1, ribLid2);

    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2 + Math.PI / 4;
      const loop = new THREE.Mesh(p.giftLoopGeom, ribbonMat);
      loop.scale.set(1.22, 0.72, 0.82);
      loop.position.set(Math.cos(ang) * 0.038, 0.172, Math.sin(ang) * 0.038);
      loop.rotation.y = -ang;
      loop.rotation.z = 0.38;
      bodyContainer.add(loop);
    }
    const centerPearl = new THREE.Mesh(p.giftPearlGeom, ribbonMat);
    centerPearl.position.y = 0.175;
    bodyContainer.add(centerPearl);
    root.add(bodyContainer);
    return root;
  }

  // ==================== HANGING DECORATED MINIATURE CHRISTMAS WISH LETTERS ====================
  // Stationary spruce twig tip & branch clasp anchored at (0, 0, 0) so letters NEVER float!
  const twig = new THREE.Mesh(p.twigStemGeom, p.twigBarkMat);
  const twigNeedles = new THREE.Mesh(p.twigNeedleGeom, p.leafMat);
  const branchClasp = new THREE.Mesh(p.branchClaspGeom, p.agedBronzeMat);
  branchClasp.rotation.y = Math.PI / 2;
  branchClasp.position.set(0, 0.012, 0);
  root.add(twig, twigNeedles, branchClasp);

  // Swinging bronze S-hook + braided twine cord + cute miniature wooden clothespin clipping the letter!
  const wireHook = new THREE.Mesh(p.branchHookGeom, p.agedBronzeMat);
  const cord = new THREE.Mesh(p.hangCordGeom, p.twineMat);
  cord.position.set(0, -0.055, 0);
  const pin = new THREE.Mesh(p.clothespinGeom, p.woodPinMat);
  pin.position.set(0, -0.11, 0);
  swingPivot.add(wireHook, cord, pin);

  const bodyDropY = -0.27;

  // Theme-tinted wax seal / envelope edge material cached cleanly by hexColor
  const waxKey = `letterWax|${hexColor}|${emissiveHex}`;
  let themeWaxMat = colorMaterialCache.get(waxKey) as THREE.MeshStandardMaterial | undefined;
  if (!themeWaxMat) {
    themeWaxMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: glowColor,
      emissiveIntensity: 0.42,
      roughness: 0.36,
      metalness: 0.15,
    });
    colorMaterialCache.set(waxKey, themeWaxMat);
  }

  // Base thick handmade envelope slab + stamped reverse address face
  let edgeMat: THREE.Material = p.creamWoolMat;
  let frontMat: THREE.Material = p.creamFrontMat;

  if (type === 'gift') {
    const giftEnvKey = `giftEnv|${hexColor}|${emissiveHex}`;
    let tintedEnvMat = colorMaterialCache.get(giftEnvKey) as THREE.MeshStandardMaterial | undefined;
    if (!tintedEnvMat) {
      tintedEnvMat = new THREE.MeshStandardMaterial({
        color: baseColor.clone().lerp(new THREE.Color(0xfff5eb), 0.22),
        map: p.letterTex.giftFront,
        bumpMap: p.letterTex.paperBump,
        bumpScale: 0.01,
        emissive: glowColor,
        emissiveIntensity: 0.36,
        roughness: 0.72,
        metalness: 0.04,
      });
      colorMaterialCache.set(giftEnvKey, tintedEnvMat);
    }
    edgeMat = tintedEnvMat;
    frontMat = tintedEnvMat;
  } else if (type === 'bell') {
    edgeMat = p.woodPinMat;
    frontMat = p.kraftFrontMat;
  } else if (type === 'star') {
    edgeMat = p.cosmicFrontMat;
    frontMat = p.cosmicFrontMat;
  }

  const envBody = new THREE.Mesh(p.envBodyGeom, edgeMat);
  envBody.castShadow = true;
  const frontFace = new THREE.Mesh(p.envFaceGeom, frontMat);
  frontFace.position.z = 0.0225;
  const backFace = new THREE.Mesh(p.envFaceGeom, p.stampedBackMat);
  backFace.position.z = -0.0225;
  backFace.rotation.y = Math.PI;
  bodyContainer.add(envBody, frontFace, backFace);

  // ==================== DISTINCT 3D CHRISTMAS DECORATIONS FOR EACH OF THE 4 LETTER TYPES ====================
  if (type === 'bauble') {
    // 1. "Thư Sáp Đỏ & Tầm Gửi" — Vintage Cream Letter with 3D Theme Wax Seal & Evergreen Holly Sprig!
    const seal = new THREE.Mesh(p.waxSealDiskGeom, themeWaxMat);
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, -0.015, 0.026);
    const sealStar = new THREE.Mesh(p.waxStarGeom, p.brushedGoldMat);
    sealStar.scale.setScalar(0.56);
    sealStar.position.set(0, -0.015, 0.036);

    const holly = buildMiniHollyCluster(p);
    holly.position.set(-0.145, 0.11, 0.028);
    holly.rotation.z = 0.24;

    bodyContainer.add(seal, sealStar, holly);
  } else if (type === 'gift') {
    // 2. "Thư Kẹo Gậy & Nơ Quà" — Ribbon-Wrapped Wish Letter with Peeking Note & Peppermint Candy Cane!
    const peekNote = new THREE.Mesh(p.peekNoteGeom, p.creamWoolMat);
    peekNote.position.set(-0.02, 0.148, -0.002);
    peekNote.rotation.z = 0.05;

    const ribH = new THREE.Mesh(p.envRibHGeom, p.brushedGoldMat);
    const ribV = new THREE.Mesh(p.envRibVGeom, p.brushedGoldMat);
    const bow = buildMiniBow(p);
    bow.position.set(0, 0, 0.032);

    const cane = buildMiniCandyCane(p);
    cane.position.set(0.115, 0.04, 0.034);
    cane.rotation.set(0.08, 0.18, -0.32);

    bodyContainer.add(peekNote, ribH, ribV, bow, cane);
  } else if (type === 'bell') {
    // 3. "Thư Chuông & Bánh Gừng" — Rustic Nordic Kraft Letter with Mini Golden Bell & Gingerbread Charm!
    const miniBell = new THREE.Mesh(p.miniBellGeom, p.brushedGoldMat);
    miniBell.position.set(0, 0.125, 0.036);
    const bellRim = new THREE.Mesh(p.miniBellRimGeom, p.brushedGoldMat);
    bellRim.rotation.x = Math.PI / 2;
    bellRim.position.set(0, 0.1, 0.036);
    const topBow = buildMiniBow(p);
    topBow.scale.setScalar(0.86);
    topBow.position.set(0, 0.165, 0.038);

    const gb = buildMiniGingerbread(p);
    gb.position.set(0.14, -0.055, 0.038);
    gb.rotation.set(0.05, 0.18, -0.16);

    const smallSeal = new THREE.Mesh(p.waxSealDiskGeom, themeWaxMat);
    smallSeal.scale.setScalar(0.76);
    smallSeal.rotation.x = Math.PI / 2;
    smallSeal.position.set(-0.03, -0.015, 0.026);

    bodyContainer.add(miniBell, bellRim, topBow, gb, smallSeal);
  } else {
    // 4. "Thư Sao 5SS & Mũ Noel" — Cosmic UET-5SS Starlight Letter wearing Mini Santa Hat & Gold 5SS Star!
    const starSeal = new THREE.Mesh(p.waxStarGeom, p.brushedGoldMat);
    starSeal.position.set(0, -0.012, 0.032);

    // Adorable tilted plush Santa Hat perched on the upper-left corner of the mini letter!
    const miniHat = new THREE.Group();
    miniHat.position.set(-0.155, 0.125, 0.026);
    miniHat.rotation.z = 0.42;
    const brim = new THREE.Mesh(p.miniHatBrimGeom, p.creamWoolMat);
    brim.rotation.x = Math.PI / 2;
    const cone = new THREE.Mesh(p.miniHatConeGeom, p.feltCrimsonMat);
    cone.position.y = 0.07;
    cone.rotation.z = -0.18;
    const pom = new THREE.Mesh(p.miniPomGeom, p.creamWoolMat);
    pom.position.set(0.026, 0.14, 0);
    miniHat.add(brim, cone, pom);

    const dropBead = new THREE.Mesh(p.woodDropBeadGeom, themeWaxMat);
    dropBead.position.set(0, -0.168, 0);

    bodyContainer.add(starSeal, miniHat, dropBead);
  }

  // Slight organic charming tilt so each miniature letter feels hand-pinned to its branch!
  bodyContainer.position.y = bodyDropY;
  bodyContainer.rotation.z = type === 'bauble' ? -0.06 : type === 'gift' ? 0.05 : type === 'bell' ? -0.04 : 0.06;

  // Soft candlelit starlight aura gently highlighting each clickable miniature Christmas letter!
  if (sharedGlowSpriteTex) {
    const auraColor = baseColor.clone().lerp(new THREE.Color(0xfff4cc), 0.58);
    const auraMat = new THREE.SpriteMaterial({
      map: sharedGlowSpriteTex,
      color: auraColor,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraSprite = new THREE.Sprite(auraMat);
    auraSprite.position.set(0, bodyDropY, -0.045);
    auraSprite.scale.set(0.95, 0.85, 1);
    auraSprite.userData.isWishAura = true;
    swingPivot.add(auraSprite);
  }

  swingPivot.add(bodyContainer);

  if (includeHitCollider) {
    const hitMesh = new THREE.Mesh(p.hitGeom, p.hitMat);
    hitMesh.position.y = bodyDropY;
    hitMesh.userData.isHitTarget = true;
    swingPivot.add(hitMesh);
  }

  root.add(swingPivot);
  return root;
}
