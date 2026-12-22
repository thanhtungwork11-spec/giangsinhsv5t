import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  buildAAAOrnamentMesh,
  createFacetedDiamondStarGeometry,
  GiftWrapVariant,
} from './buildOrnaments';
import { mergeStaticMeshesByMaterial } from './mergeStaticMeshes';
import { createPineFrondTextures } from './proceduralTextures';

export interface BranchAnchor {
  pos: THREE.Vector3;
  azimuth: number;
  tierFrac: number;
}

export interface HeroTreeController {
  group: THREE.Group;
  branchAnchors: BranchAnchor[];
  getBranchAnchorForSlot: (slotIndex: number, totalCount: number) => BranchAnchor;
  update: (elapsed: number) => void;
}

/**
 * Creates a soft, full, gently downward-arching 3D pine bough geometry (3 intersecting curved planes)
 * so branches drape naturally like a lush snow-laden Nordic Fir instead of poking out sharply!
 */
function createVolumetricBoughGeometry(): THREE.BufferGeometry {
  const makeCurvedCard = (rotZ: number, tiltX: number) => {
    const geom = new THREE.PlaneGeometry(0.82, 0.88, 3, 5);
    // Shift origin to base of branch stem so y >= 0 everywhere (prevents Math.pow negative NaN!)
    geom.translate(0, 0.44, 0);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = Math.max(0, pos.getY(i));
      // Graceful downward arch & tucked rounded tip so pine fronds drape softly!
      const frac = y / 0.88;
      const taperX = x * (1.0 - frac * frac * 0.28);
      const droopZ = -Math.pow(frac, 1.7) * 0.34 - Math.abs(x) * 0.09;
      pos.setX(i, taperX);
      pos.setZ(i, droopZ);
    }
    geom.rotateZ(rotZ);
    geom.rotateX(tiltX);
    geom.computeVertexNormals();
    return geom;
  };

  const p1 = makeCurvedCard(0, 0);
  const p2 = makeCurvedCard(0.46, 0.16);
  const p3 = makeCurvedCard(-0.46, 0.16);

  const merged = BufferGeometryUtils.mergeGeometries([p1, p2, p3], false);
  p1.dispose();
  p2.dispose();
  p3.dispose();
  return merged;
}

/**
 * Creates a sculpted, thin, organically-scalloped 3D crescent snow mantle that hugs the
 * upper-front curve of drooping pine boughs — opaque (zero alpha-overdraw lag!) with natural
 * wavy ridges so snow ledges read clearly & harmoniously against dark emerald fir needles!
 */
function createBranchSnowMantleGeometry(): THREE.BufferGeometry {
  // Slim curved pillow shell: wide along X (branch width), gently arched down along +Z (branch drape)
  const geom = new THREE.SphereGeometry(0.26, 12, 8);
  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nxFrac = x / 0.26;
    const nzFrac = z / 0.26;

    // Wide organic crescent snow shelf hugging across the pine frond width, thin vertically (NOT a round ball!)
    const scallop = 1 + Math.sin(nxFrac * 4.5 + nzFrac * 2.2) * 0.14;
    const nx = x * 1.48 * scallop;
    const nz = z * 1.05 - Math.abs(nxFrac) * 0.08;
    // Thin crust (0.055 high) curving smoothly downward along the outer lip (+Z) so it's clearly visible from front!
    const archY = -Math.max(0, nz + 0.06) * 0.42 - nxFrac * nxFrac * 0.055;
    const ny = (y > 0 ? y * 0.28 : y * 0.12) + archY;
    pos.setXYZ(i, nx, ny, nz);
  }
  geom.translate(0, 0.06, 0.18);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds the centerpiece AAA Nordic Fir Christmas Tree:
 * - Sculpted inner evergreen occlusion core + bark trunk + velvet tree skirt
 * - ~2,400 Instanced 3D pine bough fronds across 19 natural whorled tiers
 * - ~340 Instanced snow cushions resting on outer branch tips
 * - Realistic catenary-draped dark-green light cords + ~380 twinkling glass fairy bulbs
 * - ~105 Instanced inner filler metallic baubles & frosted pinecones
 * - Faceted 3D Golden Bethlehem / 5SS Astrolabe Star Topper with velvet Santa cap
 * - Luxury wrapped presents nestled around the tree skirt
 */
export function buildAAAHeroChristmasTree(
  isMobile: boolean,
  glowSpriteTex: THREE.Texture,
  snowBumpTex: THREE.Texture
): HeroTreeController {
  const group = new THREE.Group();
  const BASE_Y = -3.35;

  // ==================== 1. VELVET TREE SKIRT & BARK TRUNK ====================
  const skirtMat = new THREE.MeshPhysicalMaterial({
    color: 0x7f1d1d,
    roughness: 0.72,
    metalness: 0.05,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfca5a5),
    sheenRoughness: 0.4,
  });
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 3.32, 0.06, 56), skirtMat);
  skirt.position.y = BASE_Y + 0.03;
  skirt.receiveShadow = true;
  group.add(skirt);

  const goldTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    metalness: 0.92,
    roughness: 0.22,
    envMapIntensity: 1.8,
  });
  const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(3.24, 0.034, 10, 64), goldTrimMat);
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = BASE_Y + 0.055;
  group.add(skirtTrim);

  // Tapered dark spruce trunk
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x2e1a0f,
    roughness: 0.92,
    metalness: 0.02,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.46, 7.2, 14), trunkMat);
  trunk.position.y = BASE_Y + 3.6;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Dense inner evergreen core tiers (merged into 1 static draw call for deep shadow occlusion!)
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x05281a,
    roughness: 0.92,
    metalness: 0.0,
  });
  const coreGeoms: THREE.BufferGeometry[] = [];
  for (let t = 0; t < 8; t++) {
    const frac = t / 7;
    const r = (1 - frac * 0.85) * 2.18;
    const h = 1.65 - frac * 0.45;
    const g = new THREE.ConeGeometry(r, h, 16);
    g.translate(0, BASE_Y + 1.15 + t * 0.78, 0);
    coreGeoms.push(g);
  }
  const mergedCore = BufferGeometryUtils.mergeGeometries(coreGeoms, false);
  coreGeoms.forEach((g) => g.dispose());
  const coreMesh = new THREE.Mesh(mergedCore, coreMat);
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  coreMesh.matrixAutoUpdate = false;
  coreMesh.updateMatrix();
  group.add(coreMesh);

  // ==================== 2. INSTANCED 3D VOLUMETRIC PINE BOUGHS ====================
  const { map: pineMap, bumpMap: pineBump } = createPineFrondTextures();
  const boughGeom = createVolumetricBoughGeometry();
  const boughMat = new THREE.MeshStandardMaterial({
    map: pineMap,
    bumpMap: pineBump,
    bumpScale: 0.035,
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.68,
    metalness: 0.04,
  });

  const tierCount = isMobile ? 18 : 19;
  // Pre-compute all branch transforms, sculpted snow blankets & real physical branch tip anchors!
  const boughTransforms: Array<{ mat: THREE.Matrix4; col: THREE.Color }> = [];
  const snowCushionTransforms: THREE.Matrix4[] = [];
  const fillerTransforms: Array<{ mat: THREE.Matrix4; col: THREE.Color }> = [];
  const branchAnchors: BranchAnchor[] = [];

  const dummy = new THREE.Object3D();
  const snowDummy = new THREE.Object3D();
  const fillerDummy = new THREE.Object3D();
  // Balanced tint multipliers (multiplied against pineMap's deep emerald needles -> rich Nordic fir green!)
  const colorInner = new THREE.Color(0x3b7a57);
  const colorOuter = new THREE.Color(0x8be0ae);
  const colorFrost = new THREE.Color(0xdbeafe);

  const fillerColors = [
    new THREE.Color(0xfffdf5), // Warm cream parchment
    new THREE.Color(0xfef3c7), // Soft champagne gold
    new THREE.Color(0xffe4e6), // Cozy festive blush
    new THREE.Color(0xe0f2fe), // Frost ice-blue UET
  ];

  // Deterministic pseudo-random helper so tree looks artisanal & balanced every load
  let seed = 5552026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let tier = 0; tier < tierCount; tier++) {
    const t = tier / (tierCount - 1); // 0 bottom -> 1 top
    const y = -2.85 + t * 6.95;
    const maxRadius = (1 - Math.pow(t, 0.94)) * 2.75 + 0.12;
    const branchesInTier = Math.max(8, Math.round((isMobile ? 25 : 28) * (1 - t * 0.72)));

    // Sub-layers per tier: full lush inner filler + mid bough + outer frosted tip on mobile & desktop!
    for (let b = 0; b < branchesInTier; b++) {
      const baseAngle = (b / branchesInTier) * Math.PI * 2 + tier * 0.618 * Math.PI;

      for (let depthLayer = 0; depthLayer < 3; depthLayer++) {
        if (isMobile && depthLayer === 0 && b % 4 === 0) continue;
        const dFrac = depthLayer / 2; // 0 inner -> 1 outer tip
        // Tighter, softer radial profile so outer branches curve smoothly along the cone without spiky protrusions!
        const r = maxRadius * (0.26 + dFrac * 0.48) + (rand() - 0.5) * 0.05;
        const ang = baseAngle + (rand() - 0.5) * 0.18;
        const by = y - dFrac * 0.18 + (rand() - 0.5) * 0.06;

        dummy.position.set(Math.cos(ang) * r, by, Math.sin(ang) * r);
        dummy.rotation.set(0, 0, 0);
        // Stronger natural downward snow-heavy drape (~36°–44° downward instead of poking straight out!)
        dummy.lookAt(
          Math.cos(ang) * (r + 1.25),
          by - (0.78 + dFrac * 0.48),
          Math.sin(ang) * (r + 1.25)
        );
        dummy.rotateX(Math.PI / 2);

        const boughScale = (0.52 + (1 - t) * 0.44) * (0.82 + dFrac * 0.2);
        dummy.scale.set(boughScale * 1.12, boughScale * 0.94, boughScale);
        dummy.updateMatrix();

        const c = colorInner.clone().lerp(colorOuter, dFrac);
        // Clean frosted white-silver outer tips so painted snow powder on pine fronds shines naturally!
        if (dFrac > 0.85 && rand() > 0.22) {
          c.lerp(new THREE.Color(0xf8fbff), 0.46);
        }
        boughTransforms.push({ mat: dummy.matrix.clone(), col: c });

        // Drape realistic curved crescent snow mantles along the outer upper tier ledges!
        const snowChance = depthLayer === 2 ? (t > 0.25 ? 0.62 : 0.48) : depthLayer === 1 ? 0.16 : 0;
        if (snowChance > 0 && rand() < snowChance && t < 0.96) {
          const sr = r + boughScale * 0.26;
          const sy = by + 0.035;
          snowDummy.position.set(Math.cos(ang) * sr, sy, Math.sin(ang) * sr);
          snowDummy.rotation.set(0, 0, 0);
          // Match the natural 28° downward slope of the snow-laden pine bough so snow shelves show clearly!
          snowDummy.lookAt(
            Math.cos(ang) * (sr + 1.3),
            sy - (0.38 + dFrac * 0.18),
            Math.sin(ang) * (sr + 1.3)
          );
          const sc = boughScale * (0.72 + rand() * 0.34);
          snowDummy.scale.set(sc * 1.08, sc * 0.82, sc * 0.96);
          snowDummy.updateMatrix();
          snowCushionTransforms.push(snowDummy.matrix.clone());
        }

        // Record exact OUTERMOST spruce branch tip coordinates matching the softer draped cone
        // so every hanging wish ornament stays 100% clear of the pine needles & snow blankets!
        if (depthLayer === 2 && t >= 0.08 && t <= 0.86) {
          const anchorR = r + boughScale * 0.82;
          const anchorY = by - boughScale * 0.34;
          branchAnchors.push({
            pos: new THREE.Vector3(Math.cos(ang) * anchorR, anchorY, Math.sin(ang) * anchorR),
            azimuth: ang,
            tierFrac: t,
          });
        }

        // Tuck delicate miniature decorative holiday letters (ZERO round baubles!) around outer branches
        if (depthLayer === 2 && rand() > 0.84 && t > 0.06 && t < 0.9) {
          const decR = r + boughScale * 0.62;
          fillerDummy.position.set(
            Math.cos(ang + 0.09) * decR,
            by - boughScale * 0.28,
            Math.sin(ang + 0.09) * decR
          );
          fillerDummy.rotation.set(
            (rand() - 0.5) * 0.16,
            -(ang + 0.09) + Math.PI / 2,
            (rand() - 0.5) * 0.24
          );
          const ds = 0.82 + rand() * 0.34;
          fillerDummy.scale.setScalar(ds);
          fillerDummy.updateMatrix();
          fillerTransforms.push({
            mat: fillerDummy.matrix.clone(),
            col: fillerColors[Math.floor(rand() * fillerColors.length)],
          });
        }
      }
    }
  }

  const boughInstanced = new THREE.InstancedMesh(boughGeom, boughMat, boughTransforms.length);
  boughInstanced.castShadow = true;
  boughInstanced.receiveShadow = true;
  boughTransforms.forEach((item, idx) => {
    boughInstanced.setMatrixAt(idx, item.mat);
    boughInstanced.setColorAt(idx, item.col);
  });
  boughInstanced.instanceMatrix.needsUpdate = true;
  if (boughInstanced.instanceColor) boughInstanced.instanceColor.needsUpdate = true;
  group.add(boughInstanced);

  // ==================== 3. INSTANCED OPAQUE CRESCENT SNOW MANTLES ON PINE BOUGHS (ZERO OVERDRAW LAG!) ====================
  const snowMantleGeom = createBranchSnowMantleGeometry();
  const branchSnowMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9e8fc,
    emissive: 0x102344,
    emissiveIntensity: 0.14,
    roughness: 0.8,
    metalness: 0.01,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xe0f2fe),
    sheenRoughness: 0.55,
    bumpMap: snowBumpTex,
    bumpScale: 0.03,
  });
  const snowCushionInstanced = new THREE.InstancedMesh(
    snowMantleGeom,
    branchSnowMat,
    snowCushionTransforms.length
  );
  snowCushionInstanced.castShadow = false;
  snowCushionInstanced.receiveShadow = true;
  snowCushionTransforms.forEach((mat, idx) => snowCushionInstanced.setMatrixAt(idx, mat));
  snowCushionInstanced.instanceMatrix.needsUpdate = true;
  group.add(snowCushionInstanced);

  // ==================== 4. INSTANCED MINIATURE DECORATIVE HOLIDAY LETTERS (1 DRAW CALL, ZERO BAUBLES!) ====================
  const miniEnvCanvas = document.createElement('canvas');
  miniEnvCanvas.width = 128;
  miniEnvCanvas.height = 96;
  const mctx = miniEnvCanvas.getContext('2d')!;
  mctx.fillStyle = '#fffdf8';
  mctx.fillRect(0, 0, 128, 96);
  // Subtle festive crimson-green stitched border + triangular flap + red wax seal dot
  mctx.strokeStyle = '#c81e2b';
  mctx.lineWidth = 5;
  mctx.setLineDash([8, 8]);
  mctx.strokeRect(3, 3, 122, 90);
  mctx.strokeStyle = '#15803d';
  mctx.lineDashOffset = 8;
  mctx.strokeRect(3, 3, 122, 90);
  mctx.setLineDash([]);
  mctx.strokeStyle = '#b9833a';
  mctx.lineWidth = 2.5;
  mctx.beginPath();
  mctx.moveTo(6, 6);
  mctx.lineTo(64, 54);
  mctx.lineTo(122, 6);
  mctx.stroke();
  mctx.fillStyle = '#dc2626';
  mctx.beginPath();
  mctx.arc(64, 54, 10, 0, Math.PI * 2);
  mctx.fill();
  mctx.fillStyle = '#fde68a';
  mctx.beginPath();
  mctx.arc(64, 54, 4, 0, Math.PI * 2);
  mctx.fill();

  const miniEnvTex = new THREE.CanvasTexture(miniEnvCanvas);
  miniEnvTex.colorSpace = THREE.SRGBColorSpace;
  miniEnvTex.needsUpdate = true;

  const fillerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: miniEnvTex,
    emissive: 0x3b2e1e,
    emissiveIntensity: 0.24,
    roughness: 0.78,
    metalness: 0.02,
  });
  const fillerInstanced = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.185, 0.132, 0.022),
    fillerMat,
    fillerTransforms.length
  );
  fillerTransforms.forEach((item, idx) => {
    fillerInstanced.setMatrixAt(idx, item.mat);
    fillerInstanced.setColorAt(idx, item.col);
  });
  fillerInstanced.instanceMatrix.needsUpdate = true;
  if (fillerInstanced.instanceColor) fillerInstanced.instanceColor.needsUpdate = true;
  group.add(fillerInstanced);

  // ==================== 5. CATENARY FAIRY LIGHT GARLANDS & GLASS BULBS ====================
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x062417,
    roughness: 0.85,
  });

  // Continuous festooned cord draping naturally with catenary gravity sag around the tree
  const garlandPoints: THREE.Vector3[] = [];
  const totalSwags = 68;
  const subPerSwag = 6;
  for (let s = 0; s <= totalSwags; s++) {
    const u0 = s / totalSwags;
    const u1 = Math.min(1, (s + 1) / totalSwags);
    const a0 = s * 0.82;
    const a1 = (s + 1) * 0.82;

    const y0 = -2.68 + u0 * 6.65;
    const y1 = -2.68 + u1 * 6.65;
    const r0 = (1 - Math.pow(u0, 0.94)) * 2.68 + 0.22;
    const r1 = (1 - Math.pow(u1, 0.94)) * 2.68 + 0.22;

    const pStart = new THREE.Vector3(Math.cos(a0) * r0, y0, Math.sin(a0) * r0);
    const pEnd = new THREE.Vector3(Math.cos(a1) * r1, y1, Math.sin(a1) * r1);

    if (s === totalSwags) {
      garlandPoints.push(pStart);
      break;
    }

    for (let sub = 0; sub < subPerSwag; sub++) {
      const f = sub / subPerSwag;
      const pt = pStart.clone().lerp(pEnd, f);
      // Catenary sag between branch tips + slight tuck inward
      const sag = Math.sin(f * Math.PI) * (0.18 * (1 - u0 * 0.55));
      pt.y -= sag;
      garlandPoints.push(pt);
    }
  }

  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
  const cordMesh = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, isMobile ? 340 : 420, 0.012, 6, false),
    cordMat
  );
  group.add(cordMesh);

  // Physical miniature fairy bulbs + soft additive twinkle halos along the catenary cord
  const bulbCount = isMobile ? 320 : 360;
  const bulbGeom = new THREE.CapsuleGeometry(0.026, 0.032, 4, 8);
  //MeshBasicMaterial with HDR > 1.0 linear colors so ONLY the fairy bulbs trigger crisp UnrealBloomPass!
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bulbInstanced = new THREE.InstancedMesh(bulbGeom, bulbMat, bulbCount);

  const haloPos = new Float32Array(bulbCount * 3);
  const haloBaseCol = new Float32Array(bulbCount * 3);
  const haloDynamicCol = new Float32Array(bulbCount * 3);

  // 72% warm champagne/tungsten gold + 28% jewel accents (cohesive luxury tree look!)
  const warmFairyColors = [
    new THREE.Color(2.2, 1.55, 0.62), // Warm tungsten HDR
    new THREE.Color(2.35, 1.85, 0.88), // Champagne gold HDR
    new THREE.Color(2.1, 1.35, 0.48), // Amber hearth HDR
  ];
  const jewelFairyColors = [
    new THREE.Color(0.45, 2.05, 2.35), // Cyan aurora HDR
    new THREE.Color(2.35, 0.55, 0.88), // Ruby Noel HDR
    new THREE.Color(0.45, 2.15, 1.25), // Emerald HDR
    new THREE.Color(1.75, 0.85, 2.45), // Violet HDR
  ];

  const bulbBaseColors: THREE.Color[] = [];
  for (let i = 0; i < bulbCount; i++) {
    const u = (i + 0.5) / bulbCount;
    const pt = garlandCurve.getPointAt(u);
    const tangent = garlandCurve.getTangentAt(u);

    dummy.position.copy(pt);
    dummy.position.y -= 0.028; // Hang slightly below the wire
    dummy.rotation.set(tangent.z * 0.4, i * 0.7, -tangent.x * 0.4);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bulbInstanced.setMatrixAt(i, dummy.matrix);

    const isWarm = i % 7 !== 0 && i % 5 !== 0;
    const c = isWarm
      ? warmFairyColors[i % warmFairyColors.length].clone()
      : jewelFairyColors[i % jewelFairyColors.length].clone();

    bulbBaseColors.push(c);
    bulbInstanced.setColorAt(i, c);

    haloPos[i * 3] = pt.x;
    haloPos[i * 3 + 1] = pt.y - 0.028;
    haloPos[i * 3 + 2] = pt.z;

    // Normalize color for soft sprite halo
    const maxCh = Math.max(c.r, c.g, c.b, 1);
    haloBaseCol[i * 3] = c.r / maxCh;
    haloBaseCol[i * 3 + 1] = c.g / maxCh;
    haloBaseCol[i * 3 + 2] = c.b / maxCh;
  }
  bulbInstanced.instanceMatrix.needsUpdate = true;
  if (bulbInstanced.instanceColor) bulbInstanced.instanceColor.needsUpdate = true;
  group.add(bulbInstanced);

  const haloGeom = new THREE.BufferGeometry();
  haloGeom.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
  haloGeom.setAttribute('color', new THREE.BufferAttribute(haloDynamicCol, 3));
  const haloPoints = new THREE.Points(
    haloGeom,
    new THREE.PointsMaterial({
      size: 0.34,
      map: glowSpriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(haloPoints);

  // Single warm interior bounce PointLight (halves PBR fragment light loop cost with identical golden warmth!)
  const treeInnerLight = new THREE.PointLight(0xffb852, 10.5, 9.5, 1.75);
  treeInnerLight.position.set(0, 0.35, 0);
  group.add(treeInnerLight);

  // ==================== 6. AAA ASTROLABE / BETHLEHEM 5SS STAR TOPPER ====================
  const topperGroup = new THREE.Group();
  topperGroup.position.set(0, 4.48, 0);

  // Mounting spire socket clasping the top of the spruce
  const spireSocket = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.42, 16),
    goldTrimMat
  );
  spireSocket.position.y = -0.36;
  spireSocket.rotation.x = Math.PI;
  topperGroup.add(spireSocket);

  // Primary faceted 3D 24K gold star (calibrated emissive < bloom threshold so facets stay razor-sharp!)
  const topperGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 0.48,
    metalness: 0.92,
    roughness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 2.4,
  });
  const mainStar = new THREE.Mesh(
    createFacetedDiamondStarGeometry(0.46, 0.185, 0.13),
    topperGoldMat
  );
  topperGroup.add(mainStar);

  // Secondary rotated burst spikes (Star of Bethlehem 8-ray filigree accent)
  const crossSpikes = new THREE.Group();
  for (let r = 0; r < 5; r++) {
    const ang = (r * Math.PI * 2) / 5 + Math.PI / 5;
    const spike = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), goldTrimMat);
    spike.scale.set(0.42, 3.8, 0.42);
    spike.position.set(Math.cos(ang) * 0.24, Math.sin(ang) * 0.24, 0);
    spike.rotation.z = ang - Math.PI / 2;
    crossSpikes.add(spike);
  }
  topperGroup.add(crossSpikes);

  // Radiant HDR diamond heart inside the topper star
  const topperHeart = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 1),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.95, 1.1) })
  );
  topperGroup.add(topperHeart);

  // Counter-rotating celestial astrolabe rings around the 5SS star
  const astroRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.011, 10, 48),
    goldTrimMat
  );
  const astroRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.49, 0.009, 10, 48),
    goldTrimMat
  );
  astroRingInner.rotation.x = 0.55;
  topperGroup.add(astroRingOuter, astroRingInner);

  // Plush Velvet & Fur Santa Cap tailored onto the top-right star tip
  const santaCap = new THREE.Group();
  santaCap.position.set(0.21, 0.34, 0.02);
  santaCap.rotation.z = -0.52;

  const furMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.9,
    bumpMap: snowBumpTex,
    bumpScale: 0.02,
  });
  const velvetHatMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.65,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.35,
  });

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.042, 12, 24), furMat);
  brim.rotation.x = Math.PI / 2;
  const hatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.01, 0),
    new THREE.Vector3(0.02, 0.14, 0),
    new THREE.Vector3(0.1, 0.24, -0.02),
    new THREE.Vector3(0.19, 0.19, -0.04),
  ]);
  // Tapered drooping velvet hat body
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 20), velvetHatMat);
  hatCone.position.set(0.03, 0.14, 0);
  hatCone.rotation.z = -0.24;
  const hatTail = new THREE.Mesh(new THREE.TubeGeometry(hatCurve, 14, 0.045, 10, false), velvetHatMat);
  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), furMat);
  pomPom.position.set(0.2, 0.18, -0.04);

  santaCap.add(brim, hatCone, hatTail, pomPom);
  topperGroup.add(santaCap);

  // Subtle controlled golden aura sprite (kept delicate so star silhouette & Santa hat read clearly!)
  const topperAura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  topperAura.scale.set(1.55, 1.55, 1);
  topperGroup.add(topperAura);

  const topperLight = new THREE.PointLight(0xffcf70, 14, 11, 1.8);
  topperLight.position.set(0, 0.1, 0.3);
  topperGroup.add(topperLight);

  group.add(topperGroup);

  // ==================== 7. CLASSIC PATTERNED CHRISTMAS PRESENTS AROUND THE TREE SKIRT ====================
  const presentsGroup = new THREE.Group();
  const presentConfigs: Array<{
    ang: number;
    r: number;
    s: [number, number, number];
    wrap: GiftWrapVariant;
  }> = [
    { ang: 0.38, r: 2.84, s: [1.35, 1.15, 1.35], wrap: 'red-stars' },
    { ang: 0.78, r: 3.1, s: [1.5, 0.92, 1.18], wrap: 'white-stars' },
    { ang: 1.25, r: 2.76, s: [1.12, 1.4, 1.12], wrap: 'green-snowflakes' },
    { ang: 1.88, r: 2.94, s: [1.38, 1.08, 1.38], wrap: 'red-dots' },
    { ang: 2.48, r: 3.06, s: [1.25, 1.18, 1.25], wrap: 'white-stars' },
    { ang: 3.15, r: 2.8, s: [1.55, 0.88, 1.28], wrap: 'green-snowflakes' },
    { ang: 3.85, r: 2.94, s: [1.18, 1.32, 1.18], wrap: 'red-stars' },
    { ang: 4.52, r: 3.08, s: [1.42, 1.02, 1.32], wrap: 'white-stars' },
    { ang: 5.18, r: 2.86, s: [1.3, 1.14, 1.3], wrap: 'green-snowflakes' },
    { ang: 5.82, r: 3.04, s: [1.15, 0.96, 1.45], wrap: 'red-dots' },
  ];

  presentConfigs.forEach((cfg, idx) => {
    const giftObj = buildAAAOrnamentMesh('gift', '#ffffff', '#000000', false, false, cfg.wrap);
    giftObj.scale.set(cfg.s[0] * 1.9, cfg.s[1] * 1.9, cfg.s[2] * 1.9);
    giftObj.position.set(
      Math.cos(cfg.ang) * cfg.r,
      BASE_Y + 0.08 + cfg.s[1] * 0.22,
      Math.sin(cfg.ang) * cfg.r
    );
    giftObj.rotation.y = cfg.ang * 1.4 + idx;
    presentsGroup.add(giftObj);
  });
  // Collapse ~120 ground-present child meshes into ~12 merged static meshes!
  mergeStaticMeshesByMaterial(presentsGroup);
  group.add(presentsGroup);

  // ==================== ANIMATION UPDATE (ZERO PER-FRAME ALLOCATIONS!) ====================
  const tempColor = new THREE.Color();
  const haloAttr = haloGeom.getAttribute('color') as THREE.BufferAttribute;
  let lastTwinkleUpdate = -1;

  const update = (elapsed: number) => {
    // Gentle celestial rotation of topper & astrolabe rings
    mainStar.rotation.y = Math.sin(elapsed * 0.55) * 0.22;
    crossSpikes.rotation.y = mainStar.rotation.y;
    santaCap.rotation.y = mainStar.rotation.y;
    astroRingOuter.rotation.y = elapsed * 0.45;
    astroRingOuter.rotation.x = Math.sin(elapsed * 0.3) * 0.25;
    astroRingInner.rotation.y = -elapsed * 0.62;
    astroRingInner.rotation.z = elapsed * 0.25;

    // Subtle winter breeze sway on the tree crown
    group.rotation.z = Math.sin(elapsed * 0.65) * 0.006;

    // Throttle fairy-light shimmer to ~25Hz & avoid temporary array allocations (zero GC spikes!)
    if (elapsed - lastTwinkleUpdate >= 0.04) {
      lastTwinkleUpdate = elapsed;
      for (let i = 0; i < bulbCount; i++) {
        const base = bulbBaseColors[i];
        const wave = 0.72 + 0.36 * Math.sin(elapsed * 2.6 + i * 1.73);
        tempColor.setRGB(base.r * wave, base.g * wave, base.b * wave);
        bulbInstanced.setColorAt(i, tempColor);

        const idx3 = i * 3;
        haloDynamicCol[idx3] = haloBaseCol[idx3] * wave;
        haloDynamicCol[idx3 + 1] = haloBaseCol[idx3 + 1] * wave;
        haloDynamicCol[idx3 + 2] = haloBaseCol[idx3 + 2] * wave;
      }
      if (bulbInstanced.instanceColor) bulbInstanced.instanceColor.needsUpdate = true;
      haloAttr.needsUpdate = true;
    }
  };

  /**
   * Picks a well-distributed real physical spruce branch anchor for each wish slot
   * using golden-angle spiral target matching against the real outer bough anchors.
   */
  const getBranchAnchorForSlot = (slotIndex: number, totalCount: number): BranchAnchor => {
    const goldenAngle = 2.39996323;
    const idx = Math.max(0, slotIndex - 1);
    const effectiveMax = Math.max(20, totalCount + 4);
    const rawU = ((idx * 0.6180339887) % 1 + (idx / effectiveMax) * 0.32) % 0.84;
    const targetTier = 0.1 + rawU * 0.76;
    const targetAngle = (idx * goldenAngle) % (Math.PI * 2);

    let best = branchAnchors[0];
    let bestScore = Infinity;

    for (let i = 0; i < branchAnchors.length; i++) {
      const a = branchAnchors[i];
      let dAng = Math.abs(((a.azimuth - targetAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const dTier = Math.abs(a.tierFrac - targetTier);
      // Weight height & angular match tightly so wishes spiral harmoniously across real boughs
      const score = dTier * 3.4 + dAng * 0.65;
      if (score < bestScore) {
        bestScore = score;
        best = a;
      }
    }

    return (
      best ?? {
        pos: new THREE.Vector3(Math.cos(targetAngle) * 1.6, 0, Math.sin(targetAngle) * 1.6),
        azimuth: targetAngle,
        tierFrac: targetTier,
      }
    );
  };

  return { group, branchAnchors, getBranchAnchorForSlot, update };
}
