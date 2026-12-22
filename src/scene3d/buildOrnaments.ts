import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrnamentType } from '../types';

let sharedFiligreeBump: THREE.Texture | null = null;

// Lazily-created shared geometry & material pool so 20+ ornaments reuse the exact same GPU buffers!
interface SharedOrnamentPool {
  brushedGoldMat: THREE.MeshPhysicalMaterial;
  velvetCrimsonMat: THREE.MeshPhysicalMaterial;
  satinWhiteMat: THREE.MeshPhysicalMaterial;
  candyRedMat: THREE.MeshPhysicalMaterial;
  leafMat: THREE.MeshStandardMaterial;
  berryMat: THREE.MeshPhysicalMaterial;
  clapperMat: THREE.MeshPhysicalMaterial;
  ivoryTagMat: THREE.MeshStandardMaterial;
  hitMat: THREE.MeshBasicMaterial;
  // Branch attachment hardware (pivot strictly at y = 0 where hook clasps the real pine twig!)
  branchHookGeom: THREE.TubeGeometry;
  branchClaspGeom: THREE.TorusGeometry;
  hangCordGeom: THREE.CylinderGeometry;
  hitGeom: THREE.SphereGeometry;
  // Western Christmas Bell + Candy Cane
  bellGeom: THREE.LatheGeometry;
  bellTrim1Geom: THREE.TorusGeometry;
  bellTrim2Geom: THREE.TorusGeometry;
  crownCapGeom: THREE.CylinderGeometry;
  crownLoopGeom: THREE.TorusGeometry;
  clapperRodGeom: THREE.CylinderGeometry;
  clapperBallGeom: THREE.SphereGeometry;
  candyStemGeom: THREE.TubeGeometry;
  candyStripeGeom: THREE.TorusGeometry;
  // Plush Velvet Bow & Holly Sprig
  bowLoopGeom: THREE.TorusGeometry;
  bowKnotGeom: RoundedBoxGeometry;
  bowTailLGeom: THREE.TubeGeometry;
  bowTailRGeom: THREE.TubeGeometry;
  leafGeom: THREE.SphereGeometry;
  berryGeom: THREE.SphereGeometry;
  // Bethlehem Star + Crystal Bauble Drop
  starOuterGeom: THREE.BufferGeometry;
  starInnerGeom: THREE.BufferGeometry;
  starGemGeom: THREE.OctahedronGeometry;
  starBailGeom: THREE.TorusGeometry;
  dropBaubleGeom: THREE.SphereGeometry;
  // Western Wrapped Christmas Gift Box + Gift Tag
  giftBodyGeom: RoundedBoxGeometry;
  giftLidGeom: RoundedBoxGeometry;
  giftRibB1Geom: RoundedBoxGeometry;
  giftRibB2Geom: RoundedBoxGeometry;
  giftRibL1Geom: RoundedBoxGeometry;
  giftRibL2Geom: RoundedBoxGeometry;
  giftLoopGeom: THREE.TorusGeometry;
  giftPearlGeom: THREE.SphereGeometry;
  giftTagGeom: RoundedBoxGeometry;
  // Western Royal Venetian Bauble + Mini Gift Charm
  baubleSphereGeom: THREE.SphereGeometry;
  baubleCoreGeom: THREE.OctahedronGeometry;
  baubleBandGeom: THREE.TorusGeometry;
  baubleNeckGeom: THREE.CylinderGeometry;
  baubleRimGeom: THREE.TorusGeometry;
  baubleBailGeom: THREE.TorusGeometry;
  baubleStudGeom: THREE.SphereGeometry;
  miniGiftBoxGeom: RoundedBoxGeometry;
  miniGiftRib1Geom: RoundedBoxGeometry;
  miniGiftRib2Geom: RoundedBoxGeometry;
}

let pool: SharedOrnamentPool | null = null;

export function setSharedOrnamentBumpMap(tex: THREE.Texture): void {
  sharedFiligreeBump = tex;
  if (pool) {
    pool.brushedGoldMat.bumpMap = tex;
    pool.brushedGoldMat.needsUpdate = true;
  }
}

/**
 * Builds a true 3D diamond-faceted 5-pointed star BufferGeometry with raised front/back central pyramids.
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

function getPool(): SharedOrnamentPool {
  if (pool) return pool;

  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    emissive: 0x78350f,
    emissiveIntensity: 0.2,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.55,
    clearcoatRoughness: 0.15,
    envMapIntensity: 2.0,
    bumpMap: sharedFiligreeBump,
    bumpScale: 0.004,
  });

  const velvetCrimsonMat = new THREE.MeshPhysicalMaterial({
    color: 0xc81e3a,
    roughness: 0.58,
    metalness: 0.04,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.32,
  });

  const satinWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffdf9,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });

  const candyRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.22,
    roughness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    roughness: 0.38,
    metalness: 0.08,
  });

  const berryMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    roughness: 0.14,
    clearcoat: 1.0,
  });

  const clapperMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.15,
    metalness: 0.72,
    roughness: 0.15,
  });

  const ivoryTagMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    roughness: 0.62,
    metalness: 0.04,
  });

  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  // Curved brass S-hook whose top crook wraps tightly around y = 0 (exact pine branch contact point!)
  const branchHookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.022, 0.028, -0.026),
    new THREE.Vector3(0, 0.042, 0),
    new THREE.Vector3(0.018, 0.012, 0.014),
    new THREE.Vector3(0, -0.036, 0),
    new THREE.Vector3(0, -0.095, 0),
  ]);

  // Classic curved Western Christmas Candy Cane stem
  const candyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.14, 0),
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0.025, 0.135, 0),
    new THREE.Vector3(0.068, 0.132, 0),
    new THREE.Vector3(0.082, 0.095, 0),
  ]);

  const bellProfile = [
    new THREE.Vector2(0.0, 0.19),
    new THREE.Vector2(0.045, 0.188),
    new THREE.Vector2(0.095, 0.16),
    new THREE.Vector2(0.128, 0.095),
    new THREE.Vector2(0.146, 0.01),
    new THREE.Vector2(0.172, -0.075),
    new THREE.Vector2(0.215, -0.135),
    new THREE.Vector2(0.232, -0.155),
    new THREE.Vector2(0.225, -0.168),
    new THREE.Vector2(0.198, -0.165),
    new THREE.Vector2(0.152, -0.085),
    new THREE.Vector2(0.124, 0.005),
    new THREE.Vector2(0.102, 0.085),
    new THREE.Vector2(0.068, 0.145),
    new THREE.Vector2(0.0, 0.155),
  ];

  const bowLoopGeom = new THREE.TorusGeometry(0.062, 0.023, 8, 18);
  bowLoopGeom.scale(1.25, 0.78, 0.72);

  const tailCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.015, 0, 0.01),
    new THREE.Vector3(-0.055, -0.065, 0.025),
    new THREE.Vector3(-0.085, -0.13, 0.03),
  ]);
  const tailCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.015, 0, 0.01),
    new THREE.Vector3(0.055, -0.065, 0.025),
    new THREE.Vector3(0.085, -0.13, 0.03),
  ]);

  const leafGeom = new THREE.SphereGeometry(0.048, 8, 6);
  leafGeom.scale(1.5, 0.28, 0.72);

  pool = {
    brushedGoldMat,
    velvetCrimsonMat,
    satinWhiteMat,
    candyRedMat,
    leafMat,
    berryMat,
    clapperMat,
    ivoryTagMat,
    hitMat,
    branchHookGeom: new THREE.TubeGeometry(branchHookCurve, 12, 0.009, 6, false),
    branchClaspGeom: new THREE.TorusGeometry(0.034, 0.008, 6, 14),
    hangCordGeom: new THREE.CylinderGeometry(0.006, 0.006, 0.1, 6),
    hitGeom: new THREE.SphereGeometry(0.35, 8, 8),
    bellGeom: new THREE.LatheGeometry(bellProfile, 24),
    bellTrim1Geom: new THREE.TorusGeometry(0.184, 0.009, 8, 22),
    bellTrim2Geom: new THREE.TorusGeometry(0.222, 0.01, 8, 22),
    crownCapGeom: new THREE.CylinderGeometry(0.036, 0.052, 0.04, 12),
    crownLoopGeom: new THREE.TorusGeometry(0.03, 0.009, 8, 14),
    clapperRodGeom: new THREE.CylinderGeometry(0.009, 0.009, 0.3, 6),
    clapperBallGeom: new THREE.SphereGeometry(0.052, 12, 12),
    candyStemGeom: new THREE.TubeGeometry(candyCurve, 18, 0.022, 8, false),
    candyStripeGeom: new THREE.TorusGeometry(0.023, 0.006, 6, 10),
    bowLoopGeom,
    bowKnotGeom: new RoundedBoxGeometry(0.048, 0.044, 0.048, 2, 0.012),
    bowTailLGeom: new THREE.TubeGeometry(tailCurveL, 8, 0.016, 5, false),
    bowTailRGeom: new THREE.TubeGeometry(tailCurveR, 8, 0.016, 5, false),
    leafGeom,
    berryGeom: new THREE.SphereGeometry(0.02, 8, 8),
    starOuterGeom: createFacetedDiamondStarGeometry(0.245, 0.105, 0.088),
    starInnerGeom: createFacetedDiamondStarGeometry(0.115, 0.052, 0.102),
    starGemGeom: new THREE.OctahedronGeometry(0.045, 1),
    starBailGeom: new THREE.TorusGeometry(0.028, 0.008, 6, 14),
    dropBaubleGeom: new THREE.SphereGeometry(0.058, 14, 12),
    giftBodyGeom: new RoundedBoxGeometry(0.27, 0.22, 0.27, 3, 0.024),
    giftLidGeom: new RoundedBoxGeometry(0.295, 0.072, 0.295, 3, 0.02),
    giftRibB1Geom: new RoundedBoxGeometry(0.278, 0.224, 0.052, 2, 0.008),
    giftRibB2Geom: new RoundedBoxGeometry(0.052, 0.224, 0.278, 2, 0.008),
    giftRibL1Geom: new RoundedBoxGeometry(0.303, 0.078, 0.056, 2, 0.008),
    giftRibL2Geom: new RoundedBoxGeometry(0.056, 0.078, 0.303, 2, 0.008),
    giftLoopGeom: new THREE.TorusGeometry(0.048, 0.015, 8, 16),
    giftPearlGeom: new THREE.SphereGeometry(0.026, 10, 10),
    giftTagGeom: new RoundedBoxGeometry(0.072, 0.095, 0.012, 2, 0.004),
    baubleSphereGeom: new THREE.SphereGeometry(0.195, 24, 18),
    baubleCoreGeom: new THREE.OctahedronGeometry(0.078, 0),
    baubleBandGeom: new THREE.TorusGeometry(0.197, 0.011, 8, 24),
    baubleNeckGeom: new THREE.CylinderGeometry(0.044, 0.058, 0.048, 12),
    baubleRimGeom: new THREE.TorusGeometry(0.054, 0.009, 6, 14),
    baubleBailGeom: new THREE.TorusGeometry(0.026, 0.008, 6, 14),
    baubleStudGeom: new THREE.SphereGeometry(0.016, 8, 8),
    miniGiftBoxGeom: new RoundedBoxGeometry(0.105, 0.092, 0.105, 2, 0.012),
    miniGiftRib1Geom: new RoundedBoxGeometry(0.111, 0.096, 0.024, 2, 0.005),
    miniGiftRib2Geom: new RoundedBoxGeometry(0.024, 0.096, 0.111, 2, 0.005),
  };

  return pool;
}

function buildFestiveBowAndHolly(p: SharedOrnamentPool): THREE.Group {
  const bow = new THREE.Group();

  const leftLoop = new THREE.Mesh(p.bowLoopGeom, p.velvetCrimsonMat);
  leftLoop.position.set(-0.062, 0.015, 0);
  leftLoop.rotation.set(0, 0.18, 0.34);

  const rightLoop = new THREE.Mesh(p.bowLoopGeom, p.velvetCrimsonMat);
  rightLoop.position.set(0.062, 0.015, 0);
  rightLoop.rotation.set(0, -0.18, -0.34);

  const knot = new THREE.Mesh(p.bowKnotGeom, p.velvetCrimsonMat);
  knot.position.set(0, 0.012, 0.008);

  const tailL = new THREE.Mesh(p.bowTailLGeom, p.velvetCrimsonMat);
  const tailR = new THREE.Mesh(p.bowTailRGeom, p.velvetCrimsonMat);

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

/**
 * Builds a classic red-and-white striped Western Christmas Candy Cane ornament accent.
 */
function buildWesternCandyCane(p: SharedOrnamentPool): THREE.Group {
  const cane = new THREE.Group();
  const stem = new THREE.Mesh(p.candyStemGeom, p.satinWhiteMat);
  cane.add(stem);

  // Diagonal crimson peppermint stripes wrapped up the straight shaft
  for (let i = 0; i < 6; i++) {
    const stripe = new THREE.Mesh(p.candyStripeGeom, p.candyRedMat);
    stripe.position.set(0, -0.11 + i * 0.038, 0);
    stripe.rotation.set(Math.PI / 2 + 0.32, 0, 0.25);
    cane.add(stripe);
  }
  return cane;
}

/**
 * Builds a miniature Western wrapped Christmas Gift charm suspended alongside a glass bauble!
 */
function buildMiniWesternGiftCharm(p: SharedOrnamentPool): THREE.Group {
  const mini = new THREE.Group();
  const box = new THREE.Mesh(p.miniGiftBoxGeom, p.velvetCrimsonMat);
  const r1 = new THREE.Mesh(p.miniGiftRib1Geom, p.brushedGoldMat);
  const r2 = new THREE.Mesh(p.miniGiftRib2Geom, p.brushedGoldMat);
  const pearl = new THREE.Mesh(p.giftPearlGeom, p.brushedGoldMat);
  pearl.scale.setScalar(0.75);
  pearl.position.y = 0.056;
  mini.add(box, r1, r2, pearl);
  return mini;
}

// Cache per-(type, hexColor) colored PBR material so multiple wishes with same color share 1 shader/material!
const colorMaterialCache = new Map<string, THREE.Material>();

/**
 * Builds an AAA PBR Western Christmas Bauble & Gift Ornament reusing pooled geometries & cached materials.
 * - When `asHangingOrnament === true` (default): exact group origin `(0, 0, 0)` sits at the TOP curved
 *   brass branch hook so the ornament hangs physically DOWNWARD from the spruce branch and swings
 *   like a true pendulum around `(0, 0, 0)` with zero mid-air detachment!
 * - When `asHangingOrnament === false`: centered at `(0, 0, 0)` with no hook (for presents resting
 *   on the tree skirt & inside the Santa sleigh!).
 */
export function buildAAAOrnamentMesh(
  type: OrnamentType,
  hexColor: string,
  emissiveHex: string,
  includeHitCollider = true,
  asHangingOrnament = true
): THREE.Group {
  const p = getPool();
  const root = new THREE.Group();
  const bodyContainer = new THREE.Group();
  const baseColor = new THREE.Color(hexColor);
  const glowColor = new THREE.Color(emissiveHex);

  if (asHangingOrnament) {
    // Curved antique-brass hook + branch clasp ring anchored strictly at y = 0!
    const wireHook = new THREE.Mesh(p.branchHookGeom, p.brushedGoldMat);
    const branchClasp = new THREE.Mesh(p.branchClaspGeom, p.brushedGoldMat);
    branchClasp.rotation.y = Math.PI / 2;
    branchClasp.position.set(0, 0.012, 0);
    const cord = new THREE.Mesh(p.hangCordGeom, p.brushedGoldMat);
    cord.position.set(0, -0.055, 0);
    root.add(wireHook, branchClasp, cord);
  }

  // Vertical offset placing the top of each ornament neatly right under the brass hanging cord!
  let bodyDropY = 0;

  if (type === 'bell') {
    bodyDropY = asHangingOrnament ? -0.31 : 0;
    const key = `bell|${hexColor}|${emissiveHex}`;
    let bellMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
    if (!bellMat) {
      bellMat = new THREE.MeshPhysicalMaterial({
        color: baseColor.clone().lerp(new THREE.Color(0xfffbeb), 0.22),
        emissive: glowColor,
        emissiveIntensity: 0.34,
        metalness: 0.88,
        roughness: 0.18,
        clearcoat: 0.72,
        clearcoatRoughness: 0.12,
        envMapIntensity: 2.1,
        bumpMap: sharedFiligreeBump,
        bumpScale: 0.006,
      });
      colorMaterialCache.set(key, bellMat);
    }

    const bellMesh = new THREE.Mesh(p.bellGeom, bellMat);
    bellMesh.castShadow = true;
    bodyContainer.add(bellMesh);

    const trimRing1 = new THREE.Mesh(p.bellTrim1Geom, p.brushedGoldMat);
    trimRing1.rotation.x = Math.PI / 2;
    trimRing1.position.y = -0.095;
    const trimRing2 = new THREE.Mesh(p.bellTrim2Geom, p.brushedGoldMat);
    trimRing2.rotation.x = Math.PI / 2;
    trimRing2.position.y = -0.148;
    bodyContainer.add(trimRing1, trimRing2);

    const crownCap = new THREE.Mesh(p.crownCapGeom, p.brushedGoldMat);
    crownCap.position.y = 0.2;
    const crownLoop = new THREE.Mesh(p.crownLoopGeom, p.brushedGoldMat);
    crownLoop.position.y = 0.225;
    const clapperRod = new THREE.Mesh(p.clapperRodGeom, p.brushedGoldMat);
    const clapperBall = new THREE.Mesh(p.clapperBallGeom, p.clapperMat);
    clapperBall.position.set(0.015, -0.158, 0.01);
    bodyContainer.add(crownCap, crownLoop, clapperRod, clapperBall);

    // Classic Western Christmas Candy Cane tucked diagonally behind the plush crimson bow!
    const cane = buildWesternCandyCane(p);
    cane.position.set(-0.07, 0.11, -0.02);
    cane.rotation.set(0.12, 0.25, 0.48);
    cane.scale.setScalar(1.05);
    bodyContainer.add(cane);

    const bow = buildFestiveBowAndHolly(p);
    bow.position.set(0, 0.185, 0.068);
    bodyContainer.add(bow);
  } else if (type === 'star') {
    bodyDropY = asHangingOrnament ? -0.34 : 0;
    const key = `star|${hexColor}|${emissiveHex}`;
    let starMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
    if (!starMat) {
      starMat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        emissive: glowColor,
        emissiveIntensity: 0.65,
        metalness: 0.68,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        iridescence: 0.45,
        iridescenceIOR: 1.35,
        envMapIntensity: 2.1,
      });
      colorMaterialCache.set(key, starMat);
    }

    const starMesh = new THREE.Mesh(p.starOuterGeom, starMat);
    starMesh.castShadow = true;
    bodyContainer.add(starMesh);

    const innerGoldStar = new THREE.Mesh(p.starInnerGeom, p.brushedGoldMat);
    bodyContainer.add(innerGoldStar);

    const gemKey = `starGem|${emissiveHex}`;
    let gemMat = colorMaterialCache.get(gemKey) as THREE.MeshPhysicalMaterial | undefined;
    if (!gemMat) {
      gemMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        emissive: glowColor,
        emissiveIntensity: 1.45,
        roughness: 0.05,
        clearcoat: 1.0,
      });
      colorMaterialCache.set(gemKey, gemMat);
    }
    const gem = new THREE.Mesh(p.starGemGeom, gemMat);
    gem.scale.set(1, 1, 2.35);
    bodyContainer.add(gem);

    const bail = new THREE.Mesh(p.starBailGeom, p.brushedGoldMat);
    bail.position.y = 0.245;
    bodyContainer.add(bail);

    // Velvet Western bow perched atop the Bethlehem Star + gleaming jewel bauble drop below!
    if (asHangingOrnament) {
      const topBow = buildFestiveBowAndHolly(p);
      topBow.scale.setScalar(0.84);
      topBow.position.set(0, 0.215, 0.032);
      bodyContainer.add(topBow);

      const dropBauble = new THREE.Mesh(p.dropBaubleGeom, p.brushedGoldMat);
      dropBauble.position.set(0, -0.215, 0);
      bodyContainer.add(dropBauble);
    }
  } else if (type === 'gift') {
    bodyDropY = asHangingOrnament ? -0.27 : 0;
    const key = `gift|${hexColor}|${emissiveHex}`;
    let boxMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
    if (!boxMat) {
      boxMat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        emissive: glowColor,
        emissiveIntensity: 0.28,
        roughness: 0.34,
        metalness: 0.18,
        clearcoat: 0.52,
        clearcoatRoughness: 0.2,
        sheen: 0.85,
        sheenColor: new THREE.Color(0xffffff),
        envMapIntensity: 1.5,
        bumpMap: sharedFiligreeBump,
        bumpScale: 0.004,
      });
      colorMaterialCache.set(key, boxMat);
    }

    const body = new THREE.Mesh(p.giftBodyGeom, boxMat);
    body.position.y = -0.02;
    body.castShadow = true;
    bodyContainer.add(body);

    const lid = new THREE.Mesh(p.giftLidGeom, boxMat);
    lid.position.y = 0.11;
    lid.castShadow = true;
    bodyContainer.add(lid);

    const ribBody1 = new THREE.Mesh(p.giftRibB1Geom, p.brushedGoldMat);
    ribBody1.position.y = -0.02;
    const ribBody2 = new THREE.Mesh(p.giftRibB2Geom, p.brushedGoldMat);
    ribBody2.position.y = -0.02;
    const ribLid1 = new THREE.Mesh(p.giftRibL1Geom, p.brushedGoldMat);
    ribLid1.position.y = 0.11;
    const ribLid2 = new THREE.Mesh(p.giftRibL2Geom, p.brushedGoldMat);
    ribLid2.position.y = 0.11;
    bodyContainer.add(ribBody1, ribBody2, ribLid1, ribLid2);

    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2 + Math.PI / 4;
      const loop = new THREE.Mesh(p.giftLoopGeom, p.brushedGoldMat);
      loop.scale.set(1.2, 0.7, 0.8);
      loop.position.set(Math.cos(ang) * 0.038, 0.172, Math.sin(ang) * 0.038);
      loop.rotation.y = -ang;
      loop.rotation.z = 0.38;
      bodyContainer.add(loop);
    }

    const centerPearl = new THREE.Mesh(p.giftPearlGeom, p.clapperMat);
    centerPearl.position.y = 0.175;
    bodyContainer.add(centerPearl);

    if (asHangingOrnament) {
      // Western parchment gift tag + mini glossy crimson Christmas bauble tucked beside the ribbon!
      const tag = new THREE.Mesh(p.giftTagGeom, p.ivoryTagMat);
      tag.position.set(0.11, 0.04, 0.142);
      tag.rotation.set(-0.08, 0.15, -0.24);
      const miniCharmBauble = new THREE.Mesh(p.dropBaubleGeom, p.candyRedMat);
      miniCharmBauble.scale.setScalar(0.85);
      miniCharmBauble.position.set(-0.115, 0.145, 0.085);
      bodyContainer.add(tag, miniCharmBauble);
    }
  } else {
    // 'bauble' — Western Venetian Blown-Glass Bauble paired with a Velvet Bow & Mini Wrapped Gift Charm!
    bodyDropY = asHangingOrnament ? -0.32 : 0;
    const key = `bauble|${hexColor}|${emissiveHex}`;
    let glassShellMat = colorMaterialCache.get(key) as THREE.MeshPhysicalMaterial | undefined;
    if (!glassShellMat) {
      glassShellMat = new THREE.MeshPhysicalMaterial({
        color: baseColor,
        emissive: glowColor,
        emissiveIntensity: 0.32,
        metalness: 0.24,
        roughness: 0.06,
        transparent: true,
        opacity: 0.88,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        iridescence: 0.55,
        iridescenceIOR: 1.34,
        envMapIntensity: 2.3,
        bumpMap: sharedFiligreeBump,
        bumpScale: 0.005,
      });
      colorMaterialCache.set(key, glassShellMat);
    }

    const sphere = new THREE.Mesh(p.baubleSphereGeom, glassShellMat);
    sphere.castShadow = true;
    bodyContainer.add(sphere);

    const coreKey = `baubleCore|${hexColor}`;
    let coreMat = colorMaterialCache.get(coreKey) as THREE.MeshBasicMaterial | undefined;
    if (!coreMat) {
      const c = new THREE.Color(hexColor).lerp(new THREE.Color(0xffffff), 0.65).multiplyScalar(1.85);
      coreMat = new THREE.MeshBasicMaterial({ color: c });
      colorMaterialCache.set(coreKey, coreMat);
    }
    const innerCore = new THREE.Mesh(p.baubleCoreGeom, coreMat);
    bodyContainer.add(innerCore);

    // Ornate 24K gold equator filigree band + 6 gleaming jewel studs around the bauble
    const eqBand = new THREE.Mesh(p.baubleBandGeom, p.brushedGoldMat);
    eqBand.rotation.x = Math.PI / 2;
    bodyContainer.add(eqBand);

    for (let s = 0; s < 6; s++) {
      const sa = (s * Math.PI * 2) / 6;
      const stud = new THREE.Mesh(p.baubleStudGeom, p.clapperMat);
      stud.position.set(Math.cos(sa) * 0.204, 0, Math.sin(sa) * 0.204);
      bodyContainer.add(stud);
    }

    const neck = new THREE.Mesh(p.baubleNeckGeom, p.brushedGoldMat);
    neck.position.y = 0.195;
    const crownRim = new THREE.Mesh(p.baubleRimGeom, p.brushedGoldMat);
    crownRim.rotation.x = Math.PI / 2;
    crownRim.position.y = 0.175;
    const bail = new THREE.Mesh(p.baubleBailGeom, p.brushedGoldMat);
    bail.position.y = 0.232;
    bodyContainer.add(neck, crownRim, bail);

    if (asHangingOrnament) {
      // Plush Western crimson bow & holly sprig at the bauble crown + miniature wrapped Western gift charm!
      const crownBow = buildFestiveBowAndHolly(p);
      crownBow.scale.setScalar(0.88);
      crownBow.position.set(0, 0.205, 0.048);
      bodyContainer.add(crownBow);

      const miniGift = buildMiniWesternGiftCharm(p);
      miniGift.position.set(0.145, 0.07, 0.115);
      miniGift.rotation.set(0.15, 0.5, -0.22);
      bodyContainer.add(miniGift);
    }
  }

  bodyContainer.position.y = bodyDropY;
  root.add(bodyContainer);

  if (includeHitCollider) {
    // Invisible fast raycast collider sphere centered directly around the hanging ornament body!
    const hitMesh = new THREE.Mesh(p.hitGeom, p.hitMat);
    hitMesh.position.y = bodyDropY;
    hitMesh.userData.isHitTarget = true;
    root.add(hitMesh);
  }

  return root;
}
