import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrnamentType } from '../types';

let sharedFiligreeBump: THREE.Texture | null = null;
let sharedGlowSpriteTex: THREE.Texture | null = null;

interface ArtisanTextureSet {
  woolMap: THREE.CanvasTexture;
  woolBump: THREE.CanvasTexture;
  feltMap: THREE.CanvasTexture;
  feltBump: THREE.CanvasTexture;
  ceramicMap: THREE.CanvasTexture;
  ceramicBump: THREE.CanvasTexture;
  folkWoodMap: THREE.CanvasTexture;
  folkWoodBump: THREE.CanvasTexture;
  gingerbreadMap: THREE.CanvasTexture;
  gingerbreadBump: THREE.CanvasTexture;
}

/**
 * Procedurally paints tactile handcrafted storybook PBR textures (zero flat CG plastic!):
 * - Knitted Fair-Isle wool loops + yarn bump
 * - Mottled handmade stitched wool-felt + fiber bump
 * - Hand-painted speckled stoneware ceramic + brush relief bump
 * - Hand-carved painted Nordic folk-wood + gouge bump
 * - Baked cinnamon gingerbread cookie crumb + porous biscuit bump
 */
function createArtisanOrnamentTextures(): ArtisanTextureSet {
  let seed = 7731;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // ==================== 1. KNITTED FAIR-ISLE WOOL (COLOR + SCALAR YARN BUMP) ====================
  const woolC = document.createElement('canvas');
  woolC.width = 256;
  woolC.height = 256;
  const wctx = woolC.getContext('2d')!;
  wctx.fillStyle = '#e5e7eb';
  wctx.fillRect(0, 0, 256, 256);

  const woolBC = document.createElement('canvas');
  woolBC.width = 256;
  woolBC.height = 256;
  const wbctx = woolBC.getContext('2d')!;
  wbctx.fillStyle = '#555555';
  wbctx.fillRect(0, 0, 256, 256);

  const cols = 16;
  const rows = 20;
  const cw = 256 / cols;
  const ch = 256 / rows;

  for (let r = 0; r < rows; r++) {
    const isCreamStripe = r === 4 || r === 5 || r === 13 || r === 14;
    const isNordicRow = r >= 7 && r <= 11;
    for (let c = 0; c < cols; c++) {
      const cx = c * cw + cw * 0.5;
      const cy = r * ch + ch * 0.5;
      const isDiamond =
        isNordicRow &&
        ((r === 9 && c % 2 === 0) ||
          ((r === 8 || r === 10) && c % 2 === 1) ||
          ((r === 7 || r === 11) && c % 4 === 0));

      const shade = isCreamStripe || isDiamond ? '#fffdf8' : '#d6dae0';
      const darkShade = isCreamStripe || isDiamond ? '#e2d9c8' : '#9ca3af';

      // Knit V-stitch left & right yarn strands
      wctx.strokeStyle = shade;
      wctx.lineWidth = 4.2;
      wctx.lineCap = 'round';
      wctx.beginPath();
      wctx.moveTo(cx - cw * 0.34, cy - ch * 0.36);
      wctx.lineTo(cx - 1.2, cy + ch * 0.34);
      wctx.moveTo(cx + cw * 0.34, cy - ch * 0.36);
      wctx.lineTo(cx + 1.2, cy + ch * 0.34);
      wctx.stroke();

      // Soft shadow crease between stitches
      wctx.strokeStyle = darkShade;
      wctx.lineWidth = 1.2;
      wctx.beginPath();
      wctx.moveTo(cx, cy - ch * 0.22);
      wctx.lineTo(cx, cy + ch * 0.38);
      wctx.stroke();

      // Raised yarn stitch height on bump map
      wbctx.strokeStyle = '#ececec';
      wbctx.lineWidth = 4.6;
      wbctx.lineCap = 'round';
      wbctx.beginPath();
      wbctx.moveTo(cx - cw * 0.34, cy - ch * 0.36);
      wbctx.lineTo(cx - 1.2, cy + ch * 0.34);
      wbctx.moveTo(cx + cw * 0.34, cy - ch * 0.36);
      wbctx.lineTo(cx + 1.2, cy + ch * 0.34);
      wbctx.stroke();
    }
  }

  // ==================== 2. STITCHED HANDMADE WOOL FELT ====================
  const feltC = document.createElement('canvas');
  feltC.width = 256;
  feltC.height = 256;
  const fctx = feltC.getContext('2d')!;
  fctx.fillStyle = '#f3f1ec';
  fctx.fillRect(0, 0, 256, 256);

  const feltBC = document.createElement('canvas');
  feltBC.width = 256;
  feltBC.height = 256;
  const fbctx = feltBC.getContext('2d')!;
  fbctx.fillStyle = '#7e7e7e';
  fbctx.fillRect(0, 0, 256, 256);

  // Soft fibrous wool tufts so felt reads warm & tactile, never plastic!
  for (let i = 0; i < 1400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 3 + rand() * 9;
    const ang = rand() * Math.PI * 2;
    const light = rand() > 0.45;
    fctx.strokeStyle = light ? 'rgba(255,253,248,0.42)' : 'rgba(148,140,130,0.22)';
    fctx.lineWidth = 0.8 + rand() * 1.1;
    fctx.beginPath();
    fctx.moveTo(x, y);
    fctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    fctx.stroke();

    fbctx.strokeStyle = light ? '#b8b8b8' : '#4a4a4a';
    fbctx.lineWidth = 1.1;
    fbctx.beginPath();
    fbctx.moveTo(x, y);
    fbctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    fbctx.stroke();
  }

  // ==================== 3. HAND-PAINTED SPECKLED STONEWARE CERAMIC ====================
  const cerC = document.createElement('canvas');
  cerC.width = 512;
  cerC.height = 256;
  const cctx = cerC.getContext('2d')!;
  cctx.fillStyle = '#f1f3f5';
  cctx.fillRect(0, 0, 512, 256);

  const cerBC = document.createElement('canvas');
  cerBC.width = 512;
  cerBC.height = 256;
  const cbctx = cerBC.getContext('2d')!;
  cbctx.fillStyle = '#808080';
  cbctx.fillRect(0, 0, 512, 256);

  // Subtle hand-brushed pottery glaze bands & tiny kiln mineral speckles
  for (let y = 0; y < 256; y += 3) {
    cctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(100,116,139,0.06)';
    cctx.fillRect(0, y, 512, 2);
    cbctx.fillStyle = y % 6 === 0 ? '#929292' : '#707070';
    cbctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 420; i++) {
    const sx = rand() * 512;
    const sy = rand() * 256;
    const sr = 0.7 + rand() * 1.6;
    cctx.fillStyle = rand() > 0.35 ? 'rgba(71,55,44,0.22)' : 'rgba(255,252,240,0.45)';
    cctx.beginPath();
    cctx.arc(sx, sy, sr, 0, Math.PI * 2);
    cctx.fill();
  }

  // Hand-painted cream Nordic scallop & star belt around lower-mid stoneware glaze
  cctx.strokeStyle = '#fffbeb';
  cctx.lineWidth = 4.5;
  cctx.beginPath();
  for (let x = 0; x <= 512; x += 32) {
    cctx.arc(x + 16, 174, 16, Math.PI, 0, false);
  }
  cctx.stroke();

  cctx.fillStyle = '#fef3c7';
  for (let x = 16; x < 512; x += 32) {
    cctx.beginPath();
    cctx.arc(x, 198, 4.5, 0, Math.PI * 2);
    cctx.fill();
    cbctx.fillStyle = '#dcdcdc';
    cbctx.beginPath();
    cbctx.arc(x, 198, 5, 0, Math.PI * 2);
    cbctx.fill();
  }

  // ==================== 4. HAND-CARVED PAINTED NORDIC FOLK WOOD ====================
  const woodC = document.createElement('canvas');
  woodC.width = 512;
  woodC.height = 256;
  const wdctx = woodC.getContext('2d')!;
  wdctx.fillStyle = '#edeae4';
  wdctx.fillRect(0, 0, 512, 256);

  const woodBC = document.createElement('canvas');
  woodBC.width = 512;
  woodBC.height = 256;
  const wdbctx = woodBC.getContext('2d')!;
  wdbctx.fillStyle = '#808080';
  wdbctx.fillRect(0, 0, 512, 256);

  // Hand-carved subtle woodgrain brushstrokes
  for (let i = 0; i < 180; i++) {
    const gy = rand() * 256;
    wdctx.strokeStyle = rand() > 0.5 ? 'rgba(92,58,33,0.18)' : 'rgba(255,250,240,0.22)';
    wdctx.lineWidth = 1.2 + rand() * 2.2;
    wdctx.beginPath();
    wdctx.moveTo(0, gy);
    wdctx.bezierCurveTo(170, gy + (rand() - 0.5) * 8, 340, gy + (rand() - 0.5) * 8, 512, gy);
    wdctx.stroke();

    wdbctx.strokeStyle = rand() > 0.5 ? '#a2a2a2' : '#5e5e5e';
    wdbctx.lineWidth = 1.6;
    wdbctx.beginPath();
    wdbctx.moveTo(0, gy);
    wdbctx.lineTo(512, gy);
    wdbctx.stroke();
  }

  // Hand-painted cream folk-art dotted trim & snowflake motif near bell skirt
  wdctx.strokeStyle = '#fffbeb';
  wdctx.lineWidth = 5;
  wdctx.beginPath();
  wdctx.moveTo(0, 198);
  wdctx.lineTo(512, 198);
  wdctx.stroke();
  wdctx.fillStyle = '#fef3c7';
  for (let x = 16; x < 512; x += 32) {
    wdctx.beginPath();
    wdctx.arc(x, 174, 5.2, 0, Math.PI * 2);
    wdctx.fill();
    wdctx.beginPath();
    wdctx.arc(x + 16, 218, 3.8, 0, Math.PI * 2);
    wdctx.fill();
  }

  // ==================== 5. BAKED CINNAMON GINGERBREAD BISCUIT ====================
  const gbC = document.createElement('canvas');
  gbC.width = 256;
  gbC.height = 256;
  const gctx = gbC.getContext('2d')!;
  gctx.fillStyle = '#b97336';
  gctx.fillRect(0, 0, 256, 256);

  const gbBC = document.createElement('canvas');
  gbBC.width = 256;
  gbBC.height = 256;
  const gbbctx = gbBC.getContext('2d')!;
  gbbctx.fillStyle = '#808080';
  gbbctx.fillRect(0, 0, 256, 256);

  // Porous hand-baked biscuit crumbs & toasted cinnamon sugar flecks
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.8 + rand() * 2.1;
    const dark = rand() > 0.42;
    gctx.fillStyle = dark ? 'rgba(118,58,18,0.34)' : 'rgba(232,175,112,0.34)';
    gctx.beginPath();
    gctx.arc(x, y, r, 0, Math.PI * 2);
    gctx.fill();

    gbbctx.fillStyle = dark ? '#444444' : '#bababa';
    gbbctx.beginPath();
    gbbctx.arc(x, y, r, 0, Math.PI * 2);
    gbbctx.fill();
  }

  const wrapTex = (canvas: HTMLCanvasElement, isColor: boolean, rx = 1, ry = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    woolMap: wrapTex(woolC, true, 1.5, 1.5),
    woolBump: wrapTex(woolBC, false, 1.5, 1.5),
    feltMap: wrapTex(feltC, true, 2, 2),
    feltBump: wrapTex(feltBC, false, 2, 2),
    ceramicMap: wrapTex(cerC, true, 1, 1),
    ceramicBump: wrapTex(cerBC, false, 1, 1),
    folkWoodMap: wrapTex(woodC, true, 1, 1),
    folkWoodBump: wrapTex(woodBC, false, 1, 1),
    gingerbreadMap: wrapTex(gbC, true, 1.4, 1.4),
    gingerbreadBump: wrapTex(gbBC, false, 1.4, 1.4),
  };
}

/**
 * Builds a hand-thrown organically fluted ceramic bauble (NOT a sterile CG sphere!).
 */
function createFlutedCeramicBaubleGeometry(): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(0.205, 32, 22);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const eq = 1 - Math.min(1, Math.abs(y) / 0.21);
    // Soft hand-thrown stoneware scallop flutes + slight plump pear fullness
    const flute = 1 + Math.cos(ang * 10) * 0.055 * eq * eq;
    const plumpY = y * 0.96 - eq * 0.012;
    pos.setXYZ(i, x * flute, plumpY, z * flute);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a plump, softly beveled hand-stitched knitted Christmas Stocking silhouette!
 */
function createKnittedStockingGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.105, 0.17);
  shape.lineTo(0.095, 0.17);
  shape.lineTo(0.098, -0.05);
  shape.quadraticCurveTo(0.102, -0.155, 0.025, -0.2);
  shape.quadraticCurveTo(-0.04, -0.225, -0.145, -0.215);
  shape.quadraticCurveTo(-0.235, -0.205, -0.23, -0.125);
  shape.quadraticCurveTo(-0.222, -0.045, -0.115, -0.045);
  shape.lineTo(-0.105, 0.17);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.036,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geom.translate(0.03, 0, -0.0375);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a chubby, rounded plush wool-felt 5-pointed star cushion (soft animated silhouette!).
 */
function createPlushFeltStarGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.225 : 0.128;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  // Smooth quadratic rounded star points so it reads like a plush stuffed toy, never sharp metal!
  for (let i = 0; i < 10; i++) {
    const prev = pts[(i + 9) % 10];
    const curr = pts[i];
    const next = pts[(i + 1) % 10];
    const m1x = (prev.x + curr.x) * 0.5;
    const m1y = (prev.y + curr.y) * 0.5;
    const m2x = (curr.x + next.x) * 0.5;
    const m2y = (curr.y + next.y) * 0.5;
    if (i === 0) shape.moveTo(m1x, m1y);
    shape.quadraticCurveTo(curr.x, curr.y, m2x, m2y);
  }
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.035,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geom.translate(0, 0, -0.0275);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a true 3D diamond-faceted 5-pointed star BufferGeometry (retained for the Hero Tree Star Topper!).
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

// Lazily-created shared geometry & material pool so 20+ ornaments reuse the exact same GPU buffers!
interface SharedOrnamentPool {
  textures: ArtisanTextureSet;
  agedBronzeMat: THREE.MeshStandardMaterial;
  twineMat: THREE.MeshStandardMaterial;
  brushedGoldMat: THREE.MeshPhysicalMaterial;
  feltCrimsonMat: THREE.MeshPhysicalMaterial;
  creamWoolMat: THREE.MeshPhysicalMaterial;
  icingWhiteMat: THREE.MeshStandardMaterial;
  candyRedMat: THREE.MeshStandardMaterial;
  leafMat: THREE.MeshStandardMaterial;
  berryMat: THREE.MeshStandardMaterial;
  woodBeadMat: THREE.MeshStandardMaterial;
  buttonEyeMat: THREE.MeshStandardMaterial;
  blushCheekMat: THREE.MeshStandardMaterial;
  gingerbreadMat: THREE.MeshStandardMaterial;
  hitMat: THREE.MeshBasicMaterial;
  // Branch attachment hardware (stationary spruce twig bridging into tree + pivot strictly at y = 0!)
  twigStemGeom: THREE.CylinderGeometry;
  twigNeedleGeom: THREE.ConeGeometry;
  twigBarkMat: THREE.MeshStandardMaterial;
  branchHookGeom: THREE.TubeGeometry;
  branchClaspGeom: THREE.TorusGeometry;
  hangCordGeom: THREE.CylinderGeometry;
  hitGeom: THREE.SphereGeometry;
  // 1. Hand-Carved Folk Wood Bell + Iced Gingerbread Man
  bellGeom: THREE.LatheGeometry;
  bellRingGeom: THREE.TorusGeometry;
  woodClapperGeom: THREE.SphereGeometry;
  clapperRodGeom: THREE.CylinderGeometry;
  gbHeadGeom: THREE.SphereGeometry;
  gbBodyGeom: RoundedBoxGeometry;
  gbLimbGeom: THREE.CapsuleGeometry;
  gbButtonGeom: THREE.SphereGeometry;
  // 2. Knitted Wool Stocking + Peeking Candy Cane
  stockingGeom: THREE.BufferGeometry;
  stockingCuffGeom: THREE.TorusGeometry;
  stockingPatchGeom: THREE.SphereGeometry;
  candyStemGeom: THREE.TubeGeometry;
  candyStripeGeom: THREE.TorusGeometry;
  // 3. Plush Stitched Felt 5SS Star Buddy + Mini Santa Hat
  plushStarGeom: THREE.BufferGeometry;
  eyeBeadGeom: THREE.SphereGeometry;
  cheekBlushGeom: THREE.SphereGeometry;
  smileArcGeom: THREE.TorusGeometry;
  miniHatConeGeom: THREE.ConeGeometry;
  miniHatBrimGeom: THREE.TorusGeometry;
  miniPomGeom: THREE.SphereGeometry;
  woodDropBeadGeom: THREE.SphereGeometry;
  // 4. Hand-Painted Fluted Ceramic Bauble + Cozy Knitted Beanie
  flutedBaubleGeom: THREE.BufferGeometry;
  beanieDomeGeom: THREE.SphereGeometry;
  beanieCuffGeom: THREE.TorusGeometry;
  // Shared Felt Bow & Holly Sprig
  bowLoopGeom: THREE.TorusGeometry;
  bowKnotGeom: RoundedBoxGeometry;
  bowTailLGeom: THREE.TubeGeometry;
  bowTailRGeom: THREE.TubeGeometry;
  leafGeom: THREE.SphereGeometry;
  berryGeom: THREE.SphereGeometry;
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

  const textures = createArtisanOrnamentTextures();

  const agedBronzeMat = new THREE.MeshStandardMaterial({
    color: 0xd4a456,
    roughness: 0.48,
    metalness: 0.72,
  });

  const twineMat = new THREE.MeshStandardMaterial({
    color: 0xe7d3b1,
    roughness: 0.92,
    metalness: 0.0,
    bumpMap: textures.woolBump,
    bumpScale: 0.015,
  });

  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    emissive: 0x78350f,
    emissiveIntensity: 0.16,
    metalness: 0.85,
    roughness: 0.28,
    bumpMap: sharedFiligreeBump,
    bumpScale: 0.004,
  });

  const feltCrimsonMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8263b,
    map: textures.feltMap,
    bumpMap: textures.feltBump,
    bumpScale: 0.018,
    roughness: 0.88,
    metalness: 0.0,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.65,
  });

  const creamWoolMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf0,
    map: textures.feltMap,
    bumpMap: textures.feltBump,
    bumpScale: 0.024,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.95,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.7,
  });

  const icingWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf9,
    roughness: 0.42,
    metalness: 0.0,
  });

  const candyRedMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.36,
    metalness: 0.02,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    bumpMap: textures.feltBump,
    bumpScale: 0.012,
    roughness: 0.78,
    metalness: 0.0,
  });

  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x5c1111,
    emissiveIntensity: 0.22,
    roughness: 0.34,
    metalness: 0.02,
  });

  const woodBeadMat = new THREE.MeshStandardMaterial({
    color: 0xd49c62,
    map: textures.folkWoodMap,
    bumpMap: textures.folkWoodBump,
    bumpScale: 0.018,
    roughness: 0.72,
    metalness: 0.0,
  });

  const buttonEyeMat = new THREE.MeshStandardMaterial({
    color: 0x1f1410,
    roughness: 0.32,
    metalness: 0.06,
  });

  const blushCheekMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    roughness: 0.88,
    metalness: 0.0,
  });

  const gingerbreadMat = new THREE.MeshStandardMaterial({
    color: 0xd98a45,
    map: textures.gingerbreadMap,
    bumpMap: textures.gingerbreadBump,
    bumpScale: 0.028,
    roughness: 0.94,
    metalness: 0.0,
  });

  const twigBarkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.92,
    metalness: 0.0,
  });

  const twigStemGeom = new THREE.CylinderGeometry(0.011, 0.022, 0.34, 6);
  twigStemGeom.rotateX(Math.PI / 2);
  twigStemGeom.translate(0, 0.014, -0.16);

  const twigNeedleGeom = new THREE.ConeGeometry(0.055, 0.24, 6);
  twigNeedleGeom.rotateX(-Math.PI / 2);
  twigNeedleGeom.translate(0, 0.018, -0.18);

  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  // Hand-bent aged bronze S-hook clasped directly at y = 0 on the spruce branch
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

  // Chubby folk-carved wooden bell silhouette (warmer, plumper storybook proportions!)
  const bellProfile = [
    new THREE.Vector2(0.0, 0.19),
    new THREE.Vector2(0.055, 0.185),
    new THREE.Vector2(0.11, 0.15),
    new THREE.Vector2(0.14, 0.075),
    new THREE.Vector2(0.158, -0.015),
    new THREE.Vector2(0.195, -0.095),
    new THREE.Vector2(0.225, -0.14),
    new THREE.Vector2(0.215, -0.162),
    new THREE.Vector2(0.175, -0.155),
    new THREE.Vector2(0.138, -0.06),
    new THREE.Vector2(0.105, 0.065),
    new THREE.Vector2(0.0, 0.14),
  ];

  const bowLoopGeom = new THREE.TorusGeometry(0.06, 0.024, 8, 16);
  bowLoopGeom.scale(1.22, 0.82, 0.78);

  const tailCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.015, 0, 0.01),
    new THREE.Vector3(-0.052, -0.06, 0.024),
    new THREE.Vector3(-0.078, -0.12, 0.028),
  ]);
  const tailCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, 0, 0.01),
    new THREE.Vector3(0.052, -0.06, 0.024),
    new THREE.Vector3(0.078, -0.12, 0.028),
  ]);

  const leafGeom = new THREE.SphereGeometry(0.048, 8, 6);
  leafGeom.scale(1.45, 0.34, 0.78);

  pool = {
    textures,
    agedBronzeMat,
    twineMat,
    brushedGoldMat,
    feltCrimsonMat,
    creamWoolMat,
    icingWhiteMat,
    candyRedMat,
    leafMat,
    berryMat,
    woodBeadMat,
    buttonEyeMat,
    blushCheekMat,
    gingerbreadMat,
    hitMat,
    twigStemGeom,
    twigNeedleGeom,
    twigBarkMat,
    branchHookGeom: new THREE.TubeGeometry(branchHookCurve, 12, 0.0095, 6, false),
    branchClaspGeom: new THREE.TorusGeometry(0.034, 0.0085, 6, 14),
    hangCordGeom: new THREE.CylinderGeometry(0.0085, 0.0085, 0.1, 6),
    hitGeom: new THREE.SphereGeometry(0.36, 8, 8),
    bellGeom: new THREE.LatheGeometry(bellProfile, 22),
    bellRingGeom: new THREE.TorusGeometry(0.198, 0.014, 8, 22),
    woodClapperGeom: new THREE.SphereGeometry(0.052, 12, 12),
    clapperRodGeom: new THREE.CylinderGeometry(0.01, 0.01, 0.28, 6),
    gbHeadGeom: new THREE.SphereGeometry(0.062, 14, 12),
    gbBodyGeom: new RoundedBoxGeometry(0.105, 0.115, 0.042, 3, 0.018),
    gbLimbGeom: new THREE.CapsuleGeometry(0.022, 0.042, 4, 8),
    gbButtonGeom: new THREE.SphereGeometry(0.012, 8, 8),
    stockingGeom: createKnittedStockingGeometry(),
    stockingCuffGeom: new THREE.TorusGeometry(0.105, 0.042, 10, 20),
    stockingPatchGeom: new THREE.SphereGeometry(0.078, 12, 10),
    candyStemGeom: new THREE.TubeGeometry(candyCurve, 16, 0.021, 8, false),
    candyStripeGeom: new THREE.TorusGeometry(0.022, 0.006, 6, 10),
    plushStarGeom: createPlushFeltStarGeometry(),
    eyeBeadGeom: new THREE.SphereGeometry(0.019, 10, 10),
    cheekBlushGeom: new THREE.SphereGeometry(0.026, 10, 8),
    smileArcGeom: new THREE.TorusGeometry(0.024, 0.006, 6, 12, Math.PI),
    miniHatConeGeom: new THREE.ConeGeometry(0.072, 0.14, 14),
    miniHatBrimGeom: new THREE.TorusGeometry(0.072, 0.022, 8, 18),
    miniPomGeom: new THREE.SphereGeometry(0.026, 10, 10),
    woodDropBeadGeom: new THREE.SphereGeometry(0.046, 12, 10),
    flutedBaubleGeom: createFlutedCeramicBaubleGeometry(),
    beanieDomeGeom: new THREE.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    beanieCuffGeom: new THREE.TorusGeometry(0.145, 0.036, 10, 22),
    bowLoopGeom,
    bowKnotGeom: new RoundedBoxGeometry(0.048, 0.044, 0.048, 2, 0.014),
    bowTailLGeom: new THREE.TubeGeometry(tailCurveL, 8, 0.016, 5, false),
    bowTailRGeom: new THREE.TubeGeometry(tailCurveR, 8, 0.016, 5, false),
    leafGeom,
    berryGeom: new THREE.SphereGeometry(0.022, 8, 8),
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

function buildStitchedFeltBow(p: SharedOrnamentPool): THREE.Group {
  const bow = new THREE.Group();

  const leftLoop = new THREE.Mesh(p.bowLoopGeom, p.feltCrimsonMat);
  leftLoop.position.set(-0.06, 0.015, 0);
  leftLoop.rotation.set(0, 0.18, 0.34);

  const rightLoop = new THREE.Mesh(p.bowLoopGeom, p.feltCrimsonMat);
  rightLoop.position.set(0.06, 0.015, 0);
  rightLoop.rotation.set(0, -0.18, -0.34);

  const knot = new THREE.Mesh(p.bowKnotGeom, p.feltCrimsonMat);
  knot.position.set(0, 0.012, 0.008);

  const tailL = new THREE.Mesh(p.bowTailLGeom, p.feltCrimsonMat);
  const tailR = new THREE.Mesh(p.bowTailRGeom, p.feltCrimsonMat);

  const leaf1 = new THREE.Mesh(p.leafGeom, p.leafMat);
  leaf1.position.set(-0.05, 0.032, -0.015);
  leaf1.rotation.set(0.2, 0.3, 0.45);

  const leaf2 = new THREE.Mesh(p.leafGeom, p.leafMat);
  leaf2.position.set(0.05, 0.032, -0.015);
  leaf2.rotation.set(0.2, -0.3, -0.45);

  const b1 = new THREE.Mesh(p.berryGeom, p.berryMat);
  b1.position.set(0, 0.042, 0.025);
  const b2 = new THREE.Mesh(p.berryGeom, p.berryMat);
  b2.position.set(-0.022, 0.03, 0.024);
  const b3 = new THREE.Mesh(p.berryGeom, p.berryMat);
  b3.position.set(0.022, 0.03, 0.024);

  bow.add(leftLoop, rightLoop, knot, tailL, tailR, leaf1, leaf2, b1, b2, b3);
  return bow;
}

function buildWesternCandyCane(p: SharedOrnamentPool): THREE.Group {
  const cane = new THREE.Group();
  const stem = new THREE.Mesh(p.candyStemGeom, p.icingWhiteMat);
  cane.add(stem);
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(p.candyStripeGeom, p.candyRedMat);
    stripe.position.set(0, -0.08 + i * 0.038, 0);
    stripe.rotation.set(Math.PI / 2 + 0.32, 0, 0.25);
    cane.add(stripe);
  }
  return cane;
}

/**
 * Cute chubby hand-baked Gingerbread Man cookie charm with piped white icing & gumdrop buttons!
 */
function buildIcedGingerbreadCharm(p: SharedOrnamentPool): THREE.Group {
  const gb = new THREE.Group();

  const head = new THREE.Mesh(p.gbHeadGeom, p.gingerbreadMat);
  head.scale.set(1.06, 1.0, 0.45);
  head.position.set(0, 0.095, 0);

  const torso = new THREE.Mesh(p.gbBodyGeom, p.gingerbreadMat);
  torso.position.set(0, -0.01, 0);

  const armL = new THREE.Mesh(p.gbLimbGeom, p.gingerbreadMat);
  armL.position.set(-0.072, 0.015, 0);
  armL.rotation.z = 1.15;
  const armR = armL.clone();
  armR.position.x = 0.072;
  armR.rotation.z = -1.15;

  const legL = new THREE.Mesh(p.gbLimbGeom, p.gingerbreadMat);
  legL.position.set(-0.036, -0.085, 0);
  legL.rotation.z = -0.22;
  const legR = legL.clone();
  legR.position.x = 0.036;
  legR.rotation.z = 0.22;

  // Piped royal-icing smiling eyes, smile & festive gumdrop buttons
  const eL = new THREE.Mesh(p.gbButtonGeom, p.icingWhiteMat);
  eL.position.set(-0.022, 0.105, 0.028);
  const eR = eL.clone();
  eR.position.x = 0.022;

  const btn1 = new THREE.Mesh(p.gbButtonGeom, p.candyRedMat);
  btn1.position.set(0, 0.015, 0.024);
  const btn2 = new THREE.Mesh(p.gbButtonGeom, p.leafMat);
  btn2.position.set(0, -0.025, 0.024);

  gb.add(head, torso, armL, armR, legL, legR, eL, eR, btn1, btn2);
  return gb;
}

/**
 * Adds a charming hand-painted / button-bead storybook face (eyes + rosy cheeks + cheerful smile)!
 */
function buildStorybookFace(p: SharedOrnamentPool, zSurface: number, spread = 0.056): THREE.Group {
  const face = new THREE.Group();
  const eyeL = new THREE.Mesh(p.eyeBeadGeom, p.buttonEyeMat);
  eyeL.position.set(-spread, 0.018, zSurface);
  const eyeR = eyeL.clone();
  eyeR.position.x = spread;

  const cheekL = new THREE.Mesh(p.cheekBlushGeom, p.blushCheekMat);
  cheekL.scale.set(1.2, 0.72, 0.35);
  cheekL.position.set(-spread * 1.45, -0.012, zSurface - 0.004);
  const cheekR = cheekL.clone();
  cheekR.position.x = spread * 1.45;

  const smile = new THREE.Mesh(p.smileArcGeom, p.buttonEyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.014, zSurface);

  face.add(eyeL, eyeR, cheekL, cheekR, smile);
  return face;
}

export type GiftWrapVariant = 'white-stars' | 'green-snowflakes' | 'red-stars' | 'red-dots';

interface GiftWrapMaterials {
  boxMat: THREE.MeshPhysicalMaterial;
  ribbonMat: THREE.MeshPhysicalMaterial;
}

let giftWrapPool: Record<GiftWrapVariant, GiftWrapMaterials> | null = null;

/**
 * Generates crisp seamless PBR wrapping-paper textures & satin ribbon materials modeled directly
 * after the user's Christmas_Gifts_BaseColor.png reference:
 *  - 'white-stars': Snow-white paper with bright crimson 5-point stars + crimson satin ribbon
 *  - 'green-snowflakes': Deep forest evergreen paper with white hexagonal snowflakes & snow dots + crimson ribbon
 *  - 'red-stars': Rich Santa crimson paper with bright ruby 5-point stars + forest-green satin ribbon
 *  - 'red-dots': Festive crimson paper with crisp white snow polka dots + evergreen/gold satin ribbon
 */
function getGiftWrapMaterials(variant: GiftWrapVariant): GiftWrapMaterials {
  if (giftWrapPool) return giftWrapPool[variant];

  // Shared subtle kraft/wrapping paper micro-grain bump map (NoColorSpace)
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

  const drawStar5 = (ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number, color: string) => {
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

  const drawSnowflake6 = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) => {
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

  // 1. White paper + crisp crimson 5-point stars (matches top-left & center of Christmas_Gifts_BaseColor.png!)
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

  // 2. Deep forest evergreen + white hexagonal snowflakes & micro snow dots (matches green panels!)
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
        // Tiny snow dot nestled between snowflakes
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.beginPath();
        ctx.arc((x + step * 0.5) % S, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  // 3. Rich Santa crimson + bright ruby-red 5-point stars (matches tone-on-tone red star panels!)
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

  // 4. Deep festive crimson + crisp white polka snow dots (matches red polka-dot panels!)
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

  // Glossy festive satin ribbons matching the red & forest-green metallic ribbons in Christmas_Gifts!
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

// Cache per-(type, hexColor) handcrafted PBR materials so wishes share GPU shaders cleanly!
const colorMaterialCache = new Map<string, THREE.Material>();

/**
 * Builds an Artisanal Storybook 3D Christmas Ornament with tactile matte/satin handcrafted materials
 * (knitted wool, stitched felt plush, hand-painted fluted stoneware ceramic, folk-carved wood & iced gingerbread)
 * so tree ornaments stand apart with warmth and soul from surrounding props — NEVER shiny plastic!
 * - `asHangingOrnament === true`: pivot strictly at `(0, 0, 0)` on the top aged-bronze branch hook.
 * - `asHangingOrnament === false`: classic patterned Christmas wrapped gift box centered at `(0, 0, 0)`.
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
  // Warm storybook pastel-rich palette lift so matte felt/wool/ceramic stands out softly against dark pine!
  const baseColor = new THREE.Color(hexColor).lerp(new THREE.Color(0xfffbeb), 0.18);
  const glowColor = new THREE.Color(emissiveHex);

  if (asHangingOrnament) {
    // Stationary spruce branch tip twig & needle tuft growing straight out of the tree (never detaches!)
    const twig = new THREE.Mesh(p.twigStemGeom, p.twigBarkMat);
    const twigNeedles = new THREE.Mesh(p.twigNeedleGeom, p.leafMat);
    const branchClasp = new THREE.Mesh(p.branchClaspGeom, p.agedBronzeMat);
    branchClasp.rotation.y = Math.PI / 2;
    branchClasp.position.set(0, 0.012, 0);
    root.add(twig, twigNeedles, branchClasp);

    // Swinging aged-bronze S-hook + braided twine cord mounted inside swingPivot around (0, 0, 0)!
    const wireHook = new THREE.Mesh(p.branchHookGeom, p.agedBronzeMat);
    const cord = new THREE.Mesh(p.hangCordGeom, p.twineMat);
    cord.position.set(0, -0.055, 0);
    swingPivot.add(wireHook, cord);
  }

  let bodyDropY = 0;

  if (type === 'bell') {
    // 1. HAND-CARVED PAINTED FOLK-WOOD BELL + ICED GINGERBREAD MAN COOKIE CHARM
    bodyDropY = asHangingOrnament ? -0.3 : 0;
    const key = `folkBell|${hexColor}|${emissiveHex}`;
    let woodBellMat = colorMaterialCache.get(key) as THREE.MeshStandardMaterial | undefined;
    if (!woodBellMat) {
      woodBellMat = new THREE.MeshStandardMaterial({
        color: baseColor,
        map: p.textures.folkWoodMap,
        bumpMap: p.textures.folkWoodBump,
        bumpScale: 0.024,
        emissive: glowColor,
        emissiveIntensity: 0.38,
        roughness: 0.72,
        metalness: 0.04,
      });
      colorMaterialCache.set(key, woodBellMat);
    }

    const bellMesh = new THREE.Mesh(p.bellGeom, woodBellMat);
    bellMesh.castShadow = true;
    bodyContainer.add(bellMesh);

    const creamRim = new THREE.Mesh(p.bellRingGeom, p.creamWoolMat);
    creamRim.rotation.x = Math.PI / 2;
    creamRim.position.y = -0.14;
    bodyContainer.add(creamRim);

    const clapperRod = new THREE.Mesh(p.clapperRodGeom, p.twineMat);
    const clapperBall = new THREE.Mesh(p.woodClapperGeom, p.woodBeadMat);
    clapperBall.position.set(0.012, -0.155, 0.01);
    bodyContainer.add(clapperRod, clapperBall);

    const bow = buildStitchedFeltBow(p);
    bow.position.set(0, 0.185, 0.068);
    bodyContainer.add(bow);

    if (asHangingOrnament) {
      // Adorable baked Gingerbread Man cookie charm dangling happily beside the wooden bell!
      const gb = buildIcedGingerbreadCharm(p);
      gb.position.set(0.155, -0.02, 0.095);
      gb.rotation.set(0.06, 0.32, -0.16);
      gb.scale.setScalar(1.08);
      bodyContainer.add(gb);
    }
  } else if (type === 'star') {
    // 2. PLUSH HAND-STITCHED WOOL-FELT 5SS STAR BUDDY WEARING MINI SANTA HAT!
    bodyDropY = asHangingOrnament ? -0.34 : 0;
    const key = `feltStar|${hexColor}|${emissiveHex}`;
    let feltStarMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
    if (!feltStarMat) {
      feltStarMat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        map: p.textures.feltMap,
        bumpMap: p.textures.feltBump,
        bumpScale: 0.022,
        emissive: glowColor,
        emissiveIntensity: 0.44,
        roughness: 0.9,
        metalness: 0.0,
        sheen: 1.0,
        sheenColor: new THREE.Color(0xfffbeb),
        sheenRoughness: 0.68,
      });
      colorMaterialCache.set(key, feltStarMat);
    }

    const starPlush = new THREE.Mesh(p.plushStarGeom, feltStarMat);
    starPlush.castShadow = true;
    bodyContainer.add(starPlush);

    // Cute blushing storybook face on BOTH front & back of the plush star!
    const frontFace = buildStorybookFace(p, 0.082, 0.052);
    bodyContainer.add(frontFace);
    const backFace = buildStorybookFace(p, 0.082, 0.052);
    backFace.rotation.y = Math.PI;
    bodyContainer.add(backFace);

    if (asHangingOrnament) {
      // Cozy miniature plush Santa Hat perched jauntily on the right star arm!
      const miniHat = new THREE.Group();
      miniHat.position.set(0.11, 0.145, 0.01);
      miniHat.rotation.z = -0.52;
      const brim = new THREE.Mesh(p.miniHatBrimGeom, p.creamWoolMat);
      brim.rotation.x = Math.PI / 2;
      const cone = new THREE.Mesh(p.miniHatConeGeom, p.feltCrimsonMat);
      cone.position.y = 0.072;
      cone.rotation.z = -0.18;
      const pom = new THREE.Mesh(p.miniPomGeom, p.creamWoolMat);
      pom.position.set(0.028, 0.145, 0);
      miniHat.add(brim, cone, pom);
      bodyContainer.add(miniHat);

      // Hand-turned wooden bead tassel hanging below the plush star
      const woodBead = new THREE.Mesh(p.woodDropBeadGeom, p.woodBeadMat);
      woodBead.position.set(0, -0.23, 0);
      bodyContainer.add(woodBead);
    }
  } else if (type === 'gift') {
    if (!asHangingOrnament) {
      // Ground & Sleigh Classic Patterned Christmas Presents (using Christmas_Gifts wrapping textures!)
      const wrapOrder: GiftWrapVariant[] = ['white-stars', 'green-snowflakes', 'red-stars', 'red-dots'];
      const chosenVariant =
        giftWrapVariant ??
        wrapOrder[
          Math.abs(
            hexColor.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 0)
          ) % wrapOrder.length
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
    } else {
      // 3. KNITTED WOOL WESTERN CHRISTMAS STOCKING BRIMMING WITH CANDY CANE & HOLLY!
      bodyDropY = -0.32;
      const key = `knittedStocking|${hexColor}|${emissiveHex}`;
      let woolMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
      if (!woolMat) {
        woolMat = new THREE.MeshPhysicalMaterial({
          color: baseColor,
          map: p.textures.woolMap,
          bumpMap: p.textures.woolBump,
          bumpScale: 0.026,
          emissive: glowColor,
          emissiveIntensity: 0.38,
          roughness: 0.88,
          metalness: 0.0,
          sheen: 0.95,
          sheenColor: new THREE.Color(0xfffbeb),
          sheenRoughness: 0.68,
        });
        colorMaterialCache.set(key, woolMat);
      }

      const stocking = new THREE.Mesh(p.stockingGeom, woolMat);
      stocking.castShadow = true;
      bodyContainer.add(stocking);

      // Fluffy sheared-wool snow cuff hugging the top of the stocking
      const cuff = new THREE.Mesh(p.stockingCuffGeom, p.creamWoolMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.scale.set(1.18, 0.88, 1.15);
      cuff.position.set(0.028, 0.165, 0);
      bodyContainer.add(cuff);

      // Contrasting cream knitted heel & toe patches
      const toePatch = new THREE.Mesh(p.stockingPatchGeom, p.creamWoolMat);
      toePatch.scale.set(0.95, 0.82, 0.92);
      toePatch.position.set(-0.155, -0.135, 0);
      const heelPatch = new THREE.Mesh(p.stockingPatchGeom, p.creamWoolMat);
      heelPatch.scale.set(0.75, 0.78, 0.88);
      heelPatch.position.set(0.095, -0.12, 0);
      bodyContainer.add(toePatch, heelPatch);

      // Peppermint Candy Cane & holly sprig peeking cheerfully out of the stocking cuff!
      const cane = buildWesternCandyCane(p);
      cane.position.set(-0.025, 0.22, 0.01);
      cane.rotation.set(0.06, 0.22, 0.34);
      cane.scale.setScalar(1.05);
      bodyContainer.add(cane);

      const cuffBow = buildStitchedFeltBow(p);
      cuffBow.scale.setScalar(0.72);
      cuffBow.position.set(0.065, 0.165, 0.095);
      bodyContainer.add(cuffBow);
    }
  } else {
    // 4. 'bauble' — HAND-THROWN FLUTED STONEWARE CERAMIC BAUBLE BUDDY WEARING KNITTED BEANIE!
    bodyDropY = asHangingOrnament ? -0.34 : 0;
    const key = `ceramicBauble|${hexColor}|${emissiveHex}`;
    let ceramicMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
    if (!ceramicMat) {
      ceramicMat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        map: p.textures.ceramicMap,
        bumpMap: p.textures.ceramicBump,
        bumpScale: 0.016,
        emissive: glowColor,
        emissiveIntensity: 0.38,
        metalness: 0.04,
        roughness: 0.48,
        clearcoat: 0.28,
        clearcoatRoughness: 0.36,
        envMapIntensity: 1.15,
      });
      colorMaterialCache.set(key, ceramicMat);
    }

    const ceramicBody = new THREE.Mesh(p.flutedBaubleGeom, ceramicMat);
    ceramicBody.castShadow = true;
    bodyContainer.add(ceramicBody);

    // Warm hand-painted smiling storybook face on the front of the stoneware bauble
    const face = buildStorybookFace(p, 0.2, 0.065);
    face.position.y = 0.005;
    bodyContainer.add(face);

    if (asHangingOrnament) {
      // Cozy Knitted Winter Beanie Hat with ribbed cream cuff & pom-pom perched on top!
      const beanie = new THREE.Group();
      beanie.position.set(0, 0.115, 0);
      beanie.rotation.z = -0.14;

      const beanieCap = new THREE.Mesh(p.beanieDomeGeom, p.feltCrimsonMat);
      beanieCap.scale.set(1.02, 1.18, 1.02);
      const beanieCuff = new THREE.Mesh(p.beanieCuffGeom, p.creamWoolMat);
      beanieCuff.rotation.x = Math.PI / 2;
      beanieCuff.position.y = 0.012;
      const beaniePom = new THREE.Mesh(p.miniPomGeom, p.creamWoolMat);
      beaniePom.scale.setScalar(1.35);
      beaniePom.position.set(0.015, 0.175, 0);

      // Tiny holly sprig & berries tucked into the knitted beanie cuff!
      const sprigLeaf = new THREE.Mesh(p.leafGeom, p.leafMat);
      sprigLeaf.position.set(-0.11, 0.028, 0.11);
      sprigLeaf.rotation.set(0.3, 0.4, 0.5);
      const sprigBerry = new THREE.Mesh(p.berryGeom, p.berryMat);
      sprigBerry.position.set(-0.085, 0.032, 0.13);

      beanie.add(beanieCap, beanieCuff, beaniePom, sprigLeaf, sprigBerry);
      bodyContainer.add(beanie);
    }
  }

  bodyContainer.position.y = bodyDropY;

  if (asHangingOrnament) {
    // Soft dreamy candlelit starlight aura gently highlighting each clickable wish keepsake!
    if (sharedGlowSpriteTex) {
      const auraColor = new THREE.Color(hexColor).lerp(new THREE.Color(0xfff3c4), 0.55);
      const auraMat = new THREE.SpriteMaterial({
        map: sharedGlowSpriteTex,
        color: auraColor,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const auraSprite = new THREE.Sprite(auraMat);
      auraSprite.position.set(0, bodyDropY, -0.04);
      auraSprite.scale.set(0.92, 0.92, 1);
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
  } else {
    root.add(bodyContainer);
    if (includeHitCollider) {
      const hitMesh = new THREE.Mesh(p.hitGeom, p.hitMat);
      hitMesh.position.y = bodyDropY;
      hitMesh.userData.isHitTarget = true;
      root.add(hitMesh);
    }
  }

  return root;
}
