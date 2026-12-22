import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OrnamentType } from '../types';

let sharedFiligreeBump: THREE.Texture | null = null;

export function setSharedOrnamentBumpMap(tex: THREE.Texture): void {
  sharedFiligreeBump = tex;
}

/**
 * Builds a true 3D diamond-faceted 5-pointed star BufferGeometry with raised front/back central pyramids
 * so every star facet catches crisp PBR specular & environment reflections from different angles.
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
    // Front facet
    pushTri(frontApex, curr, next);
    // Back facet (reversed winding)
    pushTri(backApex, next, curr);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a lush 3D velvet/gold bow + optional holly leaves & crimson berries for bells and gifts.
 */
function buildFestiveBowAndHolly(
  ribbonMat: THREE.Material,
  includeHolly: boolean
): THREE.Group {
  const bow = new THREE.Group();

  // Two plump sculpted ribbon loops
  const loopGeom = new THREE.TorusGeometry(0.062, 0.024, 12, 24);
  loopGeom.scale(1.25, 0.78, 0.72);

  const leftLoop = new THREE.Mesh(loopGeom, ribbonMat);
  leftLoop.position.set(-0.062, 0.015, 0);
  leftLoop.rotation.z = 0.34;
  leftLoop.rotation.y = 0.18;

  const rightLoop = new THREE.Mesh(loopGeom, ribbonMat);
  rightLoop.position.set(0.062, 0.015, 0);
  rightLoop.rotation.z = -0.34;
  rightLoop.rotation.y = -0.18;

  // Center knot
  const knot = new THREE.Mesh(new RoundedBoxGeometry(0.048, 0.044, 0.048, 3, 0.012), ribbonMat);
  knot.position.set(0, 0.012, 0.008);

  // Two flowing ribbon tails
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
  const tailL = new THREE.Mesh(new THREE.TubeGeometry(tailCurveL, 12, 0.016, 6, false), ribbonMat);
  const tailR = new THREE.Mesh(new THREE.TubeGeometry(tailCurveR, 12, 0.016, 6, false), ribbonMat);

  bow.add(leftLoop, rightLoop, knot, tailL, tailR);

  if (includeHolly) {
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x0f5132,
      roughness: 0.35,
      metalness: 0.1,
    });
    const leafGeom = new THREE.SphereGeometry(0.048, 10, 8);
    leafGeom.scale(1.5, 0.28, 0.72);

    const leaf1 = new THREE.Mesh(leafGeom, leafMat);
    leaf1.position.set(-0.05, 0.032, -0.015);
    leaf1.rotation.set(0.2, 0.3, 0.45);

    const leaf2 = new THREE.Mesh(leafGeom, leafMat);
    leaf2.position.set(0.05, 0.032, -0.015);
    leaf2.rotation.set(0.2, -0.3, -0.45);

    const berryMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.35,
      roughness: 0.14,
      clearcoat: 1.0,
    });
    const bGeom = new THREE.SphereGeometry(0.02, 10, 10);
    const b1 = new THREE.Mesh(bGeom, berryMat);
    b1.position.set(0, 0.042, 0.025);
    const b2 = new THREE.Mesh(bGeom, berryMat);
    b2.position.set(-0.022, 0.03, 0.024);
    const b3 = new THREE.Mesh(bGeom, berryMat);
    b3.position.set(0.022, 0.03, 0.024);

    bow.add(leaf1, leaf2, b1, b2, b3);
  }

  return bow;
}

/**
 * Builds an AAA PBR 3D Christmas Wish Ornament with realistic physical materials, reflections,
 * filigree details, hanging hook, and warm inner core luminance.
 */
export function buildAAAOrnamentMesh(
  type: OrnamentType,
  hexColor: string,
  emissiveHex: string
): THREE.Group {
  const group = new THREE.Group();
  const baseColor = new THREE.Color(hexColor);
  const glowColor = new THREE.Color(emissiveHex);

  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfde68a,
    emissive: 0x78350f,
    emissiveIntensity: 0.18,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    envMapIntensity: 2.1,
    bumpMap: sharedFiligreeBump,
    bumpScale: 0.004,
  });

  const velvetCrimsonMat = new THREE.MeshPhysicalMaterial({
    color: 0xbe123c,
    roughness: 0.62,
    metalness: 0.05,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfda4af),
    sheenRoughness: 0.35,
  });

  // Top hanging brass wire hook attaching the ornament naturally to the pine branch
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.22, 0),
    new THREE.Vector3(0, 0.31, 0),
    new THREE.Vector3(0.028, 0.34, -0.02),
    new THREE.Vector3(0.045, 0.29, -0.045),
  ]);
  const wireHook = new THREE.Mesh(
    new THREE.TubeGeometry(hookCurve, 12, 0.008, 6, false),
    brushedGoldMat
  );
  group.add(wireHook);

  if (type === 'bell') {
    // Double-walled hollow sculpted sleigh/church bell with lip mouldings (NOT a paper-thin cone!)
    const bellMetallicMat = new THREE.MeshPhysicalMaterial({
      color: baseColor.clone().lerp(new THREE.Color(0xfffbeb), 0.22),
      emissive: glowColor,
      emissiveIntensity: 0.34,
      metalness: 0.88,
      roughness: 0.18,
      clearcoat: 0.75,
      clearcoatRoughness: 0.12,
      envMapIntensity: 2.2,
      bumpMap: sharedFiligreeBump,
      bumpScale: 0.006,
    });

    // Closed hollow lathe profile: outer dome -> flared lip -> inner cavity -> top ceiling
    const bellProfile = [
      new THREE.Vector2(0.0, 0.19),
      new THREE.Vector2(0.045, 0.188),
      new THREE.Vector2(0.095, 0.16),
      new THREE.Vector2(0.128, 0.095),
      new THREE.Vector2(0.146, 0.01),
      new THREE.Vector2(0.172, -0.075),
      new THREE.Vector2(0.215, -0.135),
      new THREE.Vector2(0.232, -0.155), // Outer flared sound-bow rim
      new THREE.Vector2(0.225, -0.168),
      new THREE.Vector2(0.198, -0.165), // Inner rim thickness
      new THREE.Vector2(0.152, -0.085),
      new THREE.Vector2(0.124, 0.005),
      new THREE.Vector2(0.102, 0.085),
      new THREE.Vector2(0.068, 0.145),
      new THREE.Vector2(0.0, 0.155),
    ];

    const bellGeom = new THREE.LatheGeometry(bellProfile, 36);
    const bellMesh = new THREE.Mesh(bellGeom, bellMetallicMat);
    bellMesh.castShadow = true;
    group.add(bellMesh);

    // Raised golden sound-bow decorative rings around the flare
    const trimRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.184, 0.009, 10, 32), brushedGoldMat);
    trimRing1.rotation.x = Math.PI / 2;
    trimRing1.position.y = -0.095;
    const trimRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.222, 0.01, 10, 32), brushedGoldMat);
    trimRing2.rotation.x = Math.PI / 2;
    trimRing2.position.y = -0.148;
    group.add(trimRing1, trimRing2);

    // Crown eyelet + internal clapper rod + glowing golden clapper sphere
    const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.052, 0.04, 16), brushedGoldMat);
    crownCap.position.y = 0.2;
    const crownLoop = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 10, 20), brushedGoldMat);
    crownLoop.position.y = 0.225;
    const clapperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.3, 8), brushedGoldMat);
    clapperRod.position.y = 0.0;

    const clapperBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 20, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.15, // Glows softly inside the bell mouth!
        metalness: 0.7,
        roughness: 0.15,
      })
    );
    clapperBall.position.set(0.015, -0.158, 0.01);
    group.add(crownCap, crownLoop, clapperRod, clapperBall);

    // Plush crimson velvet bow + holly leaves & berries mounted on front crown
    const bow = buildFestiveBowAndHolly(velvetCrimsonMat, true);
    bow.position.set(0, 0.185, 0.065);
    group.add(bow);
  } else if (type === 'star') {
    // Faceted 3D Diamond-Ridge Crystal/Metallic Star with ornate golden bezel & glowing heart
    const starMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      emissive: glowColor,
      emissiveIntensity: 0.65,
      metalness: 0.68,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.45,
      iridescenceIOR: 1.35,
      envMapIntensity: 2.2,
    });

    const starGeom = createFacetedDiamondStarGeometry(0.245, 0.105, 0.088);
    const starMesh = new THREE.Mesh(starGeom, starMat);
    starMesh.castShadow = true;
    group.add(starMesh);

    // Smaller rotated golden filigree star layered on center
    const innerGoldStar = new THREE.Mesh(
      createFacetedDiamondStarGeometry(0.115, 0.052, 0.102),
      brushedGoldMat
    );
    group.add(innerGoldStar);

    // Center glowing cabochon gem (front & back)
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: glowColor,
      emissiveIntensity: 1.45,
      roughness: 0.05,
      clearcoat: 1.0,
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 1), gemMat);
    gem.scale.set(1, 1, 2.35);
    group.add(gem);

    const bail = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 18), brushedGoldMat);
    bail.position.y = 0.245;
    group.add(bail);
  } else if (type === 'gift') {
    // Luxury Chamfered Velvet/Satin Present Box with overhanging lid & 6-loop sculpted gold bow
    const boxMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      emissive: glowColor,
      emissiveIntensity: 0.26,
      roughness: 0.36,
      metalness: 0.18,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      sheen: 0.85,
      sheenColor: new THREE.Color(0xffffff),
      envMapIntensity: 1.6,
      bumpMap: sharedFiligreeBump,
      bumpScale: 0.004,
    });

    const body = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.22, 0.27, 4, 0.024), boxMat);
    body.position.y = -0.02;
    body.castShadow = true;
    group.add(body);

    const lid = new THREE.Mesh(new RoundedBoxGeometry(0.295, 0.072, 0.295, 4, 0.02), boxMat);
    lid.position.y = 0.11;
    lid.castShadow = true;
    group.add(lid);

    // Crossed metallic gold foil ribbons wrapping body & lid
    const ribBody1 = new THREE.Mesh(new RoundedBoxGeometry(0.278, 0.224, 0.052, 2, 0.008), brushedGoldMat);
    ribBody1.position.y = -0.02;
    const ribBody2 = new THREE.Mesh(new RoundedBoxGeometry(0.052, 0.224, 0.278, 2, 0.008), brushedGoldMat);
    ribBody2.position.y = -0.02;
    const ribLid1 = new THREE.Mesh(new RoundedBoxGeometry(0.303, 0.078, 0.056, 2, 0.008), brushedGoldMat);
    ribLid1.position.y = 0.11;
    const ribLid2 = new THREE.Mesh(new RoundedBoxGeometry(0.056, 0.078, 0.303, 2, 0.008), brushedGoldMat);
    ribLid2.position.y = 0.11;
    group.add(ribBody1, ribBody2, ribLid1, ribLid2);

    // Multi-loop golden rosette bow on top of the lid
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2 + Math.PI / 4;
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.015, 10, 20), brushedGoldMat);
      loop.scale.set(1.2, 0.7, 0.8);
      loop.position.set(Math.cos(ang) * 0.038, 0.172, Math.sin(ang) * 0.038);
      loop.rotation.y = -ang;
      loop.rotation.z = 0.38;
      group.add(loop);
    }
    const centerPearl = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 14, 14),
      new THREE.MeshPhysicalMaterial({
        color: 0xfef08a,
        emissive: glowColor,
        emissiveIntensity: 1.25,
        roughness: 0.1,
      })
    );
    centerPearl.position.y = 0.175;
    group.add(centerPearl);
  } else {
    // 'bauble': Hand-blown translucent crystal glass bauble with glowing inner filament & fluted crown
    const glassShellMat = new THREE.MeshPhysicalMaterial({
      color: baseColor,
      emissive: glowColor,
      emissiveIntensity: 0.3,
      metalness: 0.24,
      roughness: 0.06,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.6,
      iridescenceIOR: 1.34,
      envMapIntensity: 2.4,
      bumpMap: sharedFiligreeBump,
      bumpScale: 0.005,
    });

    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.195, 36, 28), glassShellMat);
    sphere.castShadow = true;
    group.add(sphere);

    // Warm radiant star-ember core glowing INSIDE the translucent crystal bauble!
    const innerCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.078, 0),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(hexColor).lerp(new THREE.Color(0xffffff), 0.65),
      })
    );
    // Boost inner core color above 1.0 in linear HDR so bloom picks up the internal ember!
    (innerCore.material as THREE.MeshBasicMaterial).color.multiplyScalar(1.85);
    group.add(innerCore);

    // Ornate golden filigree equatorial band & meridians
    const eqBand = new THREE.Mesh(new THREE.TorusGeometry(0.197, 0.011, 10, 36), brushedGoldMat);
    eqBand.rotation.x = Math.PI / 2;
    group.add(eqBand);

    // Scalloped fluted brass crown cap + eyelet ring
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.058, 0.048, 14), brushedGoldMat);
    neck.position.y = 0.195;
    const crownRim = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.009, 8, 16), brushedGoldMat);
    crownRim.rotation.x = Math.PI / 2;
    crownRim.position.y = 0.175;
    const bail = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 18), brushedGoldMat);
    bail.position.y = 0.232;
    group.add(neck, crownRim, bail);
  }

  // Invisible generous touch/raycast collider sphere
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  group.add(hitMesh);

  return group;
}
