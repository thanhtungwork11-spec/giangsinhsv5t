import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildAAAOrnamentMesh, GiftWrapVariant } from './buildOrnaments';
import { mergeStaticMeshesByMaterial } from './mergeStaticMeshes';
import { createMoonTexture, createSnowflakeAtlasTexture } from './proceduralTextures';

export interface WinterWorldController {
  group: THREE.Group;
  update: (elapsed: number) => void;
}

// Fast deterministic 2D value noise + FBM for sculpted snow terrain & jagged Alpine mountains
function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function ridgedMountainFbm(x: number, z: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 0.055;
  for (let o = 0; o < 4; o++) {
    const n = valueNoise2D(x * freq + o * 17.3, z * freq + o * 31.1);
    const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
    sum += ridge * ridge * amp;
    freq *= 2.12;
    amp *= 0.48;
  }
  return sum;
}

const WINTER_BASE_Y = -3.35;

/**
 * Shared exact snow terrain elevation lookup so scattered village characters
 * and props always stand grounded on the FBM snow hills with zero floating!
 */
export function getWinterTerrainHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  const plazaMask = THREE.MathUtils.smoothstep(dist, 5.8, 13.5);
  const hills = (valueNoise2D(x * 0.13, z * 0.13) - 0.38) * 1.15 * plazaMask;
  const pondDist = Math.hypot(x + 5.8, z + 3.8);
  const pondDip = (1 - THREE.MathUtils.smoothstep(pondDist, 1.4, 3.6)) * -0.22;
  const mountainMask = Math.pow(THREE.MathUtils.smoothstep(dist, 27.0, 62.0), 1.45);
  const ridge = ridgedMountainFbm(x + 40, z + 40);
  const mountains = mountainMask * (1.8 + ridge * 12.2);
  return WINTER_BASE_Y + hills + pondDip + mountains;
}

/**
 * Builds a pitched gable roof prism (real triangular gable house roof, NOT a 4-sided pyramid!)
 */
function createGableRoofGeometry(width: number, height: number, length: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, height);
  shape.lineTo(width / 2, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  geom.translate(0, 0, -length / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a detailed Nordic Timber-Frame Alpine Christmas Chalet with:
 * - Stone masonry plinth, log corner beams, pitched snow-laden gable roof, overhanging eaves & icicles
 * - Mullioned multi-pane glowing hearth windows with wooden crossbars & window boxes
 * - Brick chimney stack, timber front porch & hanging brass lantern
 */
function buildNordicChalet(
  scale: number,
  snowMat: THREE.Material,
  woodMat: THREE.Material,
  darkTimberMat: THREE.Material,
  stoneMat: THREE.Material,
  warmGlassMat: THREE.Material,
  icicleMat: THREE.Material,
  glowSpriteTex: THREE.Texture
): { chalet: THREE.Group; chimneyTopLocal: THREE.Vector3 } {
  const chalet = new THREE.Group();

  const w = 2.6;
  const h = 1.65;
  const d = 2.2;

  // Stone foundation plinth
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(w + 0.16, 0.34, d + 0.16, 2, 0.03), stoneMat);
  plinth.position.y = 0.17;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  chalet.add(plinth);

  // Main timber log cabin walls
  const walls = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.02), woodMat);
  walls.position.y = 0.32 + h / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  chalet.add(walls);

  // Corner vertical dark-timber framing posts
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, h + 0.05, 0.14), darkTimberMat);
      post.position.set(sx * (w / 2 - 0.02), 0.32 + h / 2, sz * (d / 2 - 0.02));
      chalet.add(post);
    }
  }

  // Gable triangular upper timber attic wall + dark fascia eaves
  const roofBaseY = 0.32 + h - 0.04;
  const gableTimber = new THREE.Mesh(createGableRoofGeometry(w + 0.36, 1.18, d + 0.36), darkTimberMat);
  gableTimber.position.y = roofBaseY;
  gableTimber.castShadow = true;
  chalet.add(gableTimber);

  // Thick sculpted white snow blanket sitting atop the gable roof
  const snowBlanket = new THREE.Mesh(createGableRoofGeometry(w + 0.46, 1.24, d + 0.44), snowMat);
  snowBlanket.position.y = roofBaseY + 0.07;
  snowBlanket.castShadow = true;
  snowBlanket.receiveShadow = true;
  chalet.add(snowBlanket);

  // Glistening crystal icicles hanging from left & right eaves
  for (const side of [-1, 1]) {
    for (let ic = 0; ic < 7; ic++) {
      const zPos = -d * 0.45 + (ic / 6) * d * 0.9;
      const icLen = 0.16 + ((ic * 37) % 5) * 0.045;
      const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.025, icLen, 6), icicleMat);
      icicle.rotation.x = Math.PI;
      icicle.position.set(side * (w / 2 + 0.2), roofBaseY - icLen * 0.45 + 0.04, zPos);
      chalet.add(icicle);
    }
  }

  // Brick/stone chimney stack with snow collar
  const chimney = new THREE.Mesh(new RoundedBoxGeometry(0.42, 1.35, 0.42, 2, 0.02), stoneMat);
  chimney.position.set(w * 0.26, roofBaseY + 0.72, -d * 0.18);
  chimney.castShadow = true;
  const chimneyCap = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.1, 0.5, 2, 0.03), snowMat);
  chimneyCap.position.set(w * 0.26, roofBaseY + 1.4, -d * 0.18);
  chalet.add(chimney, chimneyCap);

  // Front arched wooden door + snow step + festive door wreath
  const door = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.98, 0.08, 2, 0.02), darkTimberMat);
  door.position.set(0, 0.34 + 0.49, d / 2 + 0.02);
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.13, 0.038, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.75 })
  );
  wreath.position.set(0, 1.02, d / 2 + 0.07);
  chalet.add(door, wreath);

  // Helper to build recessed mullioned 6-pane glowing windows (with wooden crossbars + snow sill!)
  const addMullionedWindow = (x: number, y: number, z: number, rotY: number) => {
    const winGroup = new THREE.Group();
    winGroup.position.set(x, y, z);
    winGroup.rotation.y = rotY;

    const ww = 0.54;
    const wh = 0.58;

    // Warm interior glowing glass pane
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), warmGlassMat);
    winGroup.add(pane);

    // Outer wooden frame + inner crossbar mullions (makes it look architectural, never a flat rectangle!)
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.08, 0.055, 0.06), darkTimberMat);
    frameTop.position.y = wh / 2 + 0.02;
    const sill = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.14, 0.06, 0.11), snowMat);
    sill.position.set(0, -wh / 2 - 0.025, 0.03);
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.036, wh, 0.045), darkTimberMat);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.036, 0.045), darkTimberMat);
    winGroup.add(frameTop, sill, barV, barH);

    chalet.add(winGroup);
  };

  // Front windows, gable attic window, and side windows
  addMullionedWindow(-0.78, 1.12, d / 2 + 0.015, 0);
  addMullionedWindow(0.78, 1.12, d / 2 + 0.015, 0);
  addMullionedWindow(0, roofBaseY + 0.44, d / 2 + 0.19, 0);
  addMullionedWindow(w / 2 + 0.015, 1.12, 0.35, Math.PI / 2);
  addMullionedWindow(-w / 2 - 0.015, 1.12, 0.35, -Math.PI / 2);

  // Warm Hanging Porch Lantern + Subtle Volumetric Warm Glow Sprite
  const lanternBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), warmGlassMat);
  lanternBulb.position.set(0.38, 1.38, d / 2 + 0.22);
  const lanternHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: 0xffb347,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lanternHalo.scale.set(2.2, 1.8, 1);
  lanternHalo.position.set(0, 1.15, d / 2 + 0.35);
  chalet.add(lanternBulb, lanternHalo);

  chalet.scale.setScalar(scale);
  return {
    chalet,
    chimneyTopLocal: new THREE.Vector3(w * 0.26 * scale, (roofBaseY + 1.48) * scale, -d * 0.18 * scale),
  };
}

/**
 * Builds an ornate Victorian Wrought-Iron Streetlamp with glowing warm lantern housing & festive wreath.
 */
function buildVictorianStreetLamp(
  ironMat: THREE.Material,
  warmGlassMat: THREE.Material,
  snowMat: THREE.Material,
  glowSpriteTex: THREE.Texture
): THREE.Group {
  const lamp = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.45, 12), ironMat);
  base.position.y = 0.22;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 2.55, 12), ironMat);
  post.position.y = 1.5;
  post.castShadow = true;

  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.04), ironMat);
  crossBar.position.y = 2.48;

  // Hexagonal Victorian glass lantern cage
  const cageBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.1, 6), ironMat);
  cageBottom.position.y = 2.78;
  const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.32, 6), warmGlassMat);
  glassCore.position.y = 2.98;
  const cageRoof = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.18, 6), ironMat);
  cageRoof.position.y = 3.22;
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.1, 6), snowMat);
  snowCap.position.y = 3.27;

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: 0xffc266,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.set(1.75, 1.75, 1);
  halo.position.y = 2.98;

  lamp.add(base, post, crossBar, cageBottom, glassCore, cageRoof, snowCap, halo);
  return lamp;
}

/**
 * Builds the complete AAA Winter World:
 * - Sky Dome + 3D Volumetric Undulating Aurora Borealis Ribbon Curtains + Cratered Moon + 1,400 Stars
 * - FBM-Sculpted Snow Valley + Jagged Snow-Capped Alpine Mountain Horizon + Frozen Clearcoat Ice Pond
 * - Detailed Nordic Timber Chalets with rising chimney smoke + Victorian Streetlamps & Market String Lights
 * - Artisanal Snowman with Top Hat & Lantern + Wooden Sleigh + 340 Instanced Snow-Dusted Alpine Forest Spruces
 * - 3-Layer Depth Snowfall + Ground Frost Mist
 */
export function buildAAAWinterWorld(
  isMobile: boolean,
  glowSpriteTex: THREE.Texture,
  snowDetailTex: THREE.Texture
): WinterWorldController {
  const group = new THREE.Group();
  const BASE_Y = -3.35;

  // ==================== 1. ARCTIC NIGHT SKY DOME, CRATER MOON & STARFIELD ====================
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 36, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, 0.0, 1.0);
          vec3 horizonCol = vec3(0.055, 0.095, 0.215);
          vec3 midSkyCol  = vec3(0.018, 0.032, 0.095);
          vec3 zenithCol  = vec3(0.006, 0.010, 0.035);

          vec3 col = mix(horizonCol, midSkyCol, smoothstep(0.0, 0.32, h));
          col = mix(col, zenithCol, smoothstep(0.28, 0.85, h));

          // Subtle atmospheric horizon glow behind the alpine mountains
          float mistBand = exp(-abs(vDir.y - 0.03) * 14.0);
          col += vec3(0.04, 0.08, 0.16) * mistBand;

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    })
  );
  group.add(skyDome);

  // 3D Physical Undulating Volumetric Aurora Borealis Ribbon Curtains!
  const auroraUniforms = {
    uTime: { value: 0 },
  };

  const buildAuroraCurtain = (
    zDepth: number,
    yBase: number,
    width: number,
    height: number,
    curvePhase: number,
    opacityScale: number
  ) => {
    const geom = new THREE.PlaneGeometry(width, height, 120, 16);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const u = x / width;
      // Graceful S-curve sweeping across the northern sky
      const zOffset = Math.sin(u * Math.PI * 2.4 + curvePhase) * 8.5 + Math.cos(u * 5.2) * 3.0;
      const yArc = Math.cos(u * Math.PI) * 3.5;
      pos.setZ(i, zOffset);
      pos.setY(i, pos.getY(i) + yArc);
    }
    geom.computeVertexNormals();

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: auroraUniforms.uTime,
        uPhase: { value: curvePhase },
        uOpacity: { value: opacityScale },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        uniform float uTime;
        uniform float uPhase;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          // Slow majestic solar-wind wave undulation
          float sway = sin(p.x * 0.11 + uTime * 0.35 + uPhase) * 1.8
                     + cos(p.x * 0.23 - uTime * 0.22) * 0.9;
          p.z += sway * uv.y;
          p.x += sin(uTime * 0.18 + uv.y * 2.0) * 0.6;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uPhase;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash1(float n) { return fract(sin(n) * 43758.5453); }
        float noise1D(float x) {
          float i = floor(x);
          float f = fract(x);
          float u = f * f * (3.0 - 2.0 * f);
          return mix(hash1(i), hash1(i + 1.0), u);
        }

        void main() {
          // Vertical magnetic-field aurora ray striations (clamp >= 0.0001 to prevent HLSL pow(0) NaN!)
          float xCoord = vUv.x * 46.0 + uPhase * 5.0;
          float ray1 = noise1D(xCoord + uTime * 0.45);
          float ray2 = noise1D(xCoord * 2.3 - uTime * 0.62);
          float rays = pow(max(ray1 * 0.62 + ray2 * 0.38, 0.0001), 1.65);

          // Horizontal fade at ribbon ends + sharp glowing bottom edge fading upward into space
          float edgeFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
          float bottomSharp = smoothstep(0.02, 0.19, vUv.y);
          float topRaw = max(1.0 - smoothstep(0.18, 0.98, vUv.y), 0.0001);
          float topFade = pow(topRaw, 1.55);
          float verticalProfile = bottomSharp * topFade;

          // Real Arctic Aurora altitude spectrum: bright emerald/cyan bottom -> royal violet/rose upper curtain
          vec3 lowerEmerald = vec3(0.10, 0.96, 0.68);
          vec3 midCyan      = vec3(0.14, 0.78, 0.98);
          vec3 upperViolet  = vec3(0.68, 0.20, 0.96);
          vec3 tipMagenta   = vec3(0.95, 0.26, 0.62);

          vec3 col = mix(lowerEmerald, midCyan, smoothstep(0.08, 0.36, vUv.y));
          col = mix(col, upperViolet, smoothstep(0.32, 0.68, vUv.y));
          col = mix(col, tipMagenta, smoothstep(0.65, 0.95, vUv.y));

          float alpha = (0.28 + rays * 0.95) * verticalProfile * edgeFade * uOpacity;
          gl_FragColor = vec4(col * alpha * 1.15, alpha);
        }
      `,
    });

    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(0, yBase, zDepth);
    return mesh;
  };

  group.add(buildAuroraCurtain(-44, 13.5, 96, 17, 0.0, 0.88));
  group.add(buildAuroraCurtain(-37, 11.8, 82, 14, 2.1, 0.72));
  group.add(buildAuroraCurtain(-52, 16.5, 110, 19, 4.2, 0.58));

  // Cratered Winter Full Moon framed visibly in the upper-right sky above the mountain peaks
  const moonTex = createMoonTexture();
  const moonGroup = new THREE.Group();
  moonGroup.position.set(13.5, 12.2, -38);
  const moonSphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 32, 24),
    new THREE.MeshBasicMaterial({ map: moonTex, color: new THREE.Color(0.96, 0.93, 0.84) })
  );
  const moonAura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowSpriteTex,
      color: 0xfde68a,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonAura.scale.set(12.5, 12.5, 1);
  moonGroup.add(moonSphere, moonAura);
  group.add(moonGroup);

  // Realistic Color-Temperature Starfield (full starry sky on both Mobile & Desktop!)
  const starCount = isMobile ? 1200 : 1400;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starTemps = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xdbeafe),
    new THREE.Color(0xfef3c7),
    new THREE.Color(0xc7d2fe),
  ];
  for (let i = 0; i < starCount; i++) {
    const r = 56 + Math.random() * 28;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.08 + Math.random() * 0.92);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = starTemps[i % starTemps.length];
    const brightness = 0.55 + Math.random() * 0.55;
    starCol[i * 3] = c.r * brightness;
    starCol[i * 3 + 1] = c.g * brightness;
    starCol[i * 3 + 2] = c.b * brightness;
  }
  const starGeom = new THREE.BufferGeometry();
  starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeom.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starPoints = new THREE.Points(
    starGeom,
    new THREE.PointsMaterial({
      size: 0.34,
      map: glowSpriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(starPoints);

  // ==================== 2. FBM SCULPTED SNOW TERRAIN, ALPINE PEAKS & FROZEN ICE POND ====================
  const segs = isMobile ? 116 : 128;
  const terrainGeom = new THREE.PlaneGeometry(136, 136, segs, segs);
  terrainGeom.rotateX(-Math.PI / 2);

  const tPos = terrainGeom.attributes.position as THREE.BufferAttribute;
  const tColors = new Float32Array(tPos.count * 3);
  const colPlazaSnow = new THREE.Color(0x617db2);
  const colDeepSnow = new THREE.Color(0x3a5282);
  const colDriftHighlight = new THREE.Color(0x88a8dc);
  const colPeakSnow = new THREE.Color(0x87a6dc);
  const colGraniteRock = new THREE.Color(0x11192e);

  const terrainHeightAt = getWinterTerrainHeightAt;

  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const y = terrainHeightAt(x, z);
    tPos.setY(i, y);
  }
  terrainGeom.computeVertexNormals();

  const tNorm = terrainGeom.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < tPos.count; i++) {
    const px = tPos.getX(i);
    const pz = tPos.getZ(i);
    const y = tPos.getY(i) - BASE_Y;
    const ny = tNorm.getY(i); // Steepness: 1 = flat, < 0.72 = steep cliff rock
    const driftNoise = valueNoise2D(px * 0.24 + 11.3, pz * 0.24 - 7.1);
    let c = colPlazaSnow.clone().lerp(colDeepSnow, THREE.MathUtils.clamp(y * 0.14, 0, 1));
    // Subtle moonlit powdery highlights on raised wind-sculpted snowdrift crests
    c.lerp(colDriftHighlight, THREE.MathUtils.smoothstep(driftNoise, 0.55, 0.92) * 0.28);
    if (y > 2.2) {
      // Exposed granite cliff rock on steep mountain slopes, bright snow on ridges!
      const rockFactor = THREE.MathUtils.clamp((0.82 - ny) * 3.4, 0, 0.88);
      c.lerp(colPeakSnow, THREE.MathUtils.clamp((y - 2.2) / 10, 0, 1));
      c.lerp(colGraniteRock, rockFactor);
    }
    tColors[i * 3] = c.r;
    tColors[i * 3 + 1] = c.g;
    tColors[i * 3 + 2] = c.b;
  }
  terrainGeom.setAttribute('color', new THREE.BufferAttribute(tColors, 3));

  // Powdery subsurface-sheen snow terrain with wind-swept sastrugi ripples & crystal sparkle roughness!
  const terrainMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.03,
    sheen: 0.52,
    sheenColor: new THREE.Color(0xdbeafe),
    sheenRoughness: 0.62,
    bumpMap: snowDetailTex,
    bumpScale: 0.055,
    roughnessMap: snowDetailTex,
  });
  const terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // Stone Cobblestone & Frosted Gold-Inlaid Circular Town Square Podium under the Hero Tree
  const podiumStoneMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.65,
    metalness: 0.12,
    bumpMap: snowDetailTex,
    bumpScale: 0.02,
  });
  const plazaCurb = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.72, 0.12, 64), podiumStoneMat);
  plazaCurb.position.y = BASE_Y + 0.01;
  plazaCurb.receiveShadow = true;
  group.add(plazaCurb);

  // Frozen Mirror-Ice Pond reflecting the tree, chalets & aurora!
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0x163052,
    roughness: 0.07,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.95,
    envMapIntensity: 2.2,
  });
  const icePond = new THREE.Mesh(new THREE.CircleGeometry(3.2, 36), iceMat);
  icePond.rotation.x = -Math.PI / 2;
  icePond.scale.set(1.35, 0.85, 1);
  icePond.position.set(-5.8, BASE_Y - 0.06, -3.8);
  icePond.receiveShadow = true;
  group.add(icePond);

  // ==================== 3. NORDIC TIMBER CHALETS + CHIMNEY SMOKE + STREETLAMPS ====================
  const snowBuildMat = new THREE.MeshPhysicalMaterial({
    color: 0x7e9ad0,
    roughness: 0.8,
    metalness: 0.03,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xe0f2fe),
    sheenRoughness: 0.6,
    bumpMap: snowDetailTex,
    bumpScale: 0.032,
  });
  const logWoodMat = new THREE.MeshStandardMaterial({
    color: 0x5c341d,
    roughness: 0.82,
    metalness: 0.04,
  });
  const darkTimberMat = new THREE.MeshStandardMaterial({
    color: 0x2b170c,
    roughness: 0.88,
  });
  const stonePlinthMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.88,
  });
  // Calibrated HDR warm hearth glass (>1.0 triggers gentle warm bloom!)
  const warmHearthGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(1.45, 0.88, 0.28),
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const crystalIcicleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.84,
    clearcoat: 1.0,
    envMapIntensity: 2.2,
  });

  const chaletPlacements = [
    { x: -9.8, z: -10.2, s: 1.08, lookX: 0, lookZ: 1 },
    { x: -3.9, z: -13.4, s: 1.16, lookX: 0, lookZ: 0 },
    { x: 4.3, z: -13.1, s: 1.12, lookX: -1, lookZ: 1 },
    { x: 10.1, z: -9.8, s: 1.06, lookX: -1, lookZ: 2 },
    { x: -13.5, z: -3.4, s: 0.98, lookX: 0, lookZ: 0 },
    { x: 13.4, z: -3.1, s: 1.02, lookX: 0, lookZ: 0 },
  ];

  const staticVillageGroup = new THREE.Group();
  const chimneyWorldOrigins: THREE.Vector3[] = [];

  chaletPlacements.forEach((cp) => {
    const { chalet, chimneyTopLocal } = buildNordicChalet(
      cp.s,
      snowBuildMat,
      logWoodMat,
      darkTimberMat,
      stonePlinthMat,
      warmHearthGlassMat,
      crystalIcicleMat,
      glowSpriteTex
    );
    const groundY = terrainHeightAt(cp.x, cp.z) - 0.12;
    chalet.position.set(cp.x, groundY, cp.z);
    chalet.lookAt(cp.lookX, groundY, cp.lookZ);
    staticVillageGroup.add(chalet);

    chalet.updateMatrixWorld(true);
    const worldChimney = chimneyTopLocal.clone().applyMatrix4(chalet.matrixWorld);
    chimneyWorldOrigins.push(worldChimney);
  });

  // Consolidate 4 chalet PointLights into 2 wide warm hearth pools (50% cheaper PBR shading, identical cozy glow!)
  const leftVillageHearth = new THREE.PointLight(0xffaa4c, 22, 16.5, 1.7);
  leftVillageHearth.position.set(-6.6, BASE_Y + 2.3, -9.2);
  const rightVillageHearth = new THREE.PointLight(0xffaa4c, 22, 16.5, 1.7);
  rightVillageHearth.position.set(6.8, BASE_Y + 2.3, -9.0);
  group.add(leftVillageHearth, rightVillageHearth);

  // Rising Volumetric Chimney Smoke Particles
  const puffsPerChimney = 7;
  const smokeTotal = chimneyWorldOrigins.length * puffsPerChimney;
  const smokePos = new Float32Array(smokeTotal * 3);
  const smokeSeeds = new Float32Array(smokeTotal);
  for (let i = 0; i < smokeTotal; i++) {
    const ch = chimneyWorldOrigins[i % chimneyWorldOrigins.length];
    const phase = (Math.floor(i / chimneyWorldOrigins.length) / puffsPerChimney);
    smokeSeeds[i] = phase;
    smokePos[i * 3] = ch.x;
    smokePos[i * 3 + 1] = ch.y + phase * 3.2;
    smokePos[i * 3 + 2] = ch.z;
  }
  const smokeGeom = new THREE.BufferGeometry();
  smokeGeom.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const smokePoints = new THREE.Points(
    smokeGeom,
    new THREE.PointsMaterial({
      size: 0.95,
      map: glowSpriteTex,
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  group.add(smokePoints);

  // Ornate Victorian Streetlamps + Draped Catenary Festive Market Bulbs around the Village Plaza
  const wroughtIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.78,
    roughness: 0.35,
  });

  const lampSpots = [
    new THREE.Vector3(-6.2, 0, -6.6),
    new THREE.Vector3(-2.4, 0, -8.3),
    new THREE.Vector3(2.4, 0, -8.3),
    new THREE.Vector3(6.2, 0, -6.6),
    new THREE.Vector3(7.6, 0, -2.2),
    new THREE.Vector3(-7.6, 0, -2.2),
  ];

  const lampTopAnchors: THREE.Vector3[] = [];
  lampSpots.forEach((ls) => {
    const y = terrainHeightAt(ls.x, ls.z) - 0.04;
    const lamp = buildVictorianStreetLamp(wroughtIronMat, warmHearthGlassMat, snowBuildMat, glowSpriteTex);
    lamp.position.set(ls.x, y, ls.z);
    staticVillageGroup.add(lamp);
    lampTopAnchors.push(new THREE.Vector3(ls.x, y + 2.48, ls.z));
  });

  // String catenary market lights between consecutive Victorian streetlamps along the back semicircle!
  const marketBulbPositions: THREE.Vector3[] = [];
  const connectPairs = [
    [5, 0],
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
  ];
  connectPairs.forEach(([aIdx, bIdx]) => {
    const pA = lampTopAnchors[aIdx];
    const pB = lampTopAnchors[bIdx];
    const curvePts: THREE.Vector3[] = [];
    for (let k = 0; k <= 12; k++) {
      const f = k / 12;
      const pt = pA.clone().lerp(pB, f);
      pt.y -= Math.sin(f * Math.PI) * 0.48;
      curvePts.push(pt);
      if (k > 0 && k < 12) marketBulbPositions.push(pt.clone());
    }
    const wire = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 14, 0.012, 5, false),
      wroughtIronMat
    );
    staticVillageGroup.add(wire);
  });

  const marketBulbsInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.052, 10, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.5, 0.6) }),
    marketBulbPositions.length
  );
  const mDummy = new THREE.Object3D();
  marketBulbPositions.forEach((pt, idx) => {
    mDummy.position.set(pt.x, pt.y - 0.04, pt.z);
    mDummy.updateMatrix();
    marketBulbsInst.setMatrixAt(idx, mDummy.matrix);
  });
  marketBulbsInst.instanceMatrix.needsUpdate = true;
  group.add(marketBulbsInst);

  // ==================== 4. ARTISANAL SNOWMAN, WOODEN SLEIGH & TIMBER FENCES ====================
  const snowman = new THREE.Group();
  const smBase = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), snowBuildMat);
  smBase.scale.set(1.06, 0.92, 1.06);
  smBase.position.y = 0.4;
  smBase.castShadow = true;

  const smTorso = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), snowBuildMat);
  smTorso.scale.set(1.04, 0.94, 1.04);
  smTorso.position.y = 1.02;
  smTorso.castShadow = true;

  const smHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 18), snowBuildMat);
  smHead.position.y = 1.48;
  smHead.castShadow = true;

  // Victorian Felt Top Hat with crimson ribbon band
  const feltMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 });
  const redVelvet = new THREE.MeshPhysicalMaterial({
    color: 0xbe123c,
    roughness: 0.6,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfda4af),
  });
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.02, 1.68, 0);
  hatGroup.rotation.z = -0.12;
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24), feltMat);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.165, 0.28, 24), feltMat);
  hatCrown.position.y = 0.15;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.168, 0.055, 24), redVelvet);
  hatBand.position.y = 0.04;
  hatGroup.add(hatBrim, hatCrown, hatBand);

  // Knitted Scarf + Tail + Coal Eyes/Buttons + Carrot Nose + Twig Arms + Hanging Lantern
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.052, 10, 22), redVelvet);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.28;
  const scarfTail = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.36, 0.045, 2, 0.015), redVelvet);
  scarfTail.position.set(0.13, 1.11, 0.19);
  scarfTail.rotation.z = 0.18;

  const carrot = new THREE.Mesh(
    new THREE.ConeGeometry(0.042, 0.22, 12),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 })
  );
  carrot.rotation.x = Math.PI / 2;
  carrot.position.set(0, 1.48, 0.28);

  const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), feltMat);
  eye1.position.set(-0.08, 1.54, 0.215);
  const eye2 = eye1.clone();
  eye2.position.x = 0.08;
  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), feltMat);
    btn.position.set(0, 1.14 - b * 0.12, 0.33 - Math.abs(b - 1) * 0.02);
    snowman.add(btn);
  }

  // Natural woody twig arms + glowing mini brass lantern in snowman's hand
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.58, 6), darkTimberMat);
  armL.position.set(-0.48, 1.12, 0.05);
  armL.rotation.z = 1.05;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.58, 6), darkTimberMat);
  armR.position.set(0.48, 1.14, 0.08);
  armR.rotation.z = -0.95;

  const handLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.14, 6), warmHearthGlassMat);
  handLantern.position.set(0.7, 1.12, 0.1);

  snowman.add(smBase, smTorso, smHead, hatGroup, scarfRing, scarfTail, carrot, eye1, eye2, armL, armR, handLantern);
  snowman.position.set(5.25, getWinterTerrainHeightAt(5.25, 1.55), 1.55);
  snowman.rotation.y = -0.58;
  staticVillageGroup.add(snowman);

  // Carved Wooden Holiday Sleigh parked near plaza edge
  const sleigh = new THREE.Group();
  const runnerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.65, 0.04, 0),
    new THREE.Vector3(0.45, 0.04, 0),
    new THREE.Vector3(0.78, 0.28, 0),
    new THREE.Vector3(0.72, 0.44, 0),
  ]);
  const runnerGeom = new THREE.TubeGeometry(runnerCurve, 20, 0.028, 8, false);
  const runner1 = new THREE.Mesh(runnerGeom, wroughtIronMat);
  runner1.position.z = 0.34;
  const runner2 = new THREE.Mesh(runnerGeom, wroughtIronMat);
  runner2.position.z = -0.34;

  const sleighBody = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.32, 0.72, 3, 0.05), redVelvet);
  sleighBody.position.set(-0.04, 0.3, 0);
  sleighBody.castShadow = true;
  const sleighBack = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.52, 0.74, 3, 0.04), redVelvet);
  sleighBack.position.set(-0.55, 0.48, 0);
  sleighBack.rotation.z = 0.22;

  // Gold brass trim rails + festive wrapped presents loaded inside the sleigh!
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    metalness: 0.9,
    roughness: 0.22,
  });
  const railL = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.035, 0.035), brassMat);
  railL.position.set(-0.02, 0.48, 0.35);
  const railR = railL.clone();
  railR.position.z = -0.35;
  sleigh.add(runner1, runner2, sleighBody, sleighBack, railL, railR);

  const sleighGifts: Array<{
    pos: [number, number, number];
    s: number;
    rotY: number;
    wrap: GiftWrapVariant;
  }> = [
    { pos: [-0.22, 0.56, -0.1], s: 1.55, rotY: 0.2, wrap: 'green-snowflakes' },
    { pos: [0.16, 0.52, 0.12], s: 1.35, rotY: -0.4, wrap: 'white-stars' },
    { pos: [0.02, 0.62, -0.14], s: 1.15, rotY: 0.75, wrap: 'red-dots' },
  ];
  sleighGifts.forEach((sg) => {
    const gMesh = buildAAAOrnamentMesh('gift', '#ffffff', '#000000', false, false, sg.wrap);
    gMesh.scale.setScalar(sg.s);
    gMesh.position.set(sg.pos[0], sg.pos[1], sg.pos[2]);
    gMesh.rotation.y = sg.rotY;
    sleigh.add(gMesh);
  });

  sleigh.position.set(-4.5, BASE_Y + 0.02, 1.95);
  sleigh.rotation.y = 0.65;
  staticVillageGroup.add(sleigh);

  // Merge ~300 static chalet, lamp, wire, snowman, and sleigh meshes into ~12 GPU draw calls!
  mergeStaticMeshesByMaterial(staticVillageGroup);
  group.add(staticVillageGroup);

  // ==================== 5. 260 INSTANCED SNOW-DUSTED ALPINE FOREST SPRUCES (NATURAL GRADIENT TIERS) ====================
  const buildFrostedSpruceTier = (radius: number, height: number, yCenter: number, snowStartFrac: number) => {
    const geom = new THREE.ConeGeometry(radius, height, 12, 5);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const cols = new Float32Array(pos.count * 3);
    const deepPine = new THREE.Color(0x0a3624);
    const frostedTip = new THREE.Color(0x5271a6);

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const ly = pos.getY(i); // -height/2 .. +height/2
      const lz = pos.getZ(i);
      const hFrac = (ly + height / 2) / height; // 0 skirt -> 1 apex
      // Fluted natural branch wave around the skirt of each spruce tier
      const ang = Math.atan2(lz, lx);
      const flute = 1 + (1 - hFrac) * 0.12 * Math.sin(ang * 7 + yCenter * 3);
      pos.setX(i, lx * flute);
      pos.setZ(i, lz * flute);

      const snowMix = THREE.MathUtils.smoothstep(hFrac, snowStartFrac, 0.95) * 0.85;
      const c = deepPine.clone().lerp(frostedTip, snowMix);
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    geom.translate(0, yCenter, 0);
    geom.computeVertexNormals();
    geom.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return geom;
  };

  const mergedSpruceGeom = BufferGeometryUtils.mergeGeometries(
    [
      buildFrostedSpruceTier(0.98, 1.35, 0.88, 0.48),
      buildFrostedSpruceTier(0.78, 1.22, 1.65, 0.42),
      buildFrostedSpruceTier(0.56, 1.08, 2.34, 0.35),
      buildFrostedSpruceTier(0.34, 0.85, 2.88, 0.25),
    ],
    false
  );

  const forestFoliageMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.03,
  });

  const forestSpots: THREE.Matrix4[] = [];
  const fDummy = new THREE.Object3D();
  let fSeed = 918273;
  const fRand = () => {
    fSeed = (fSeed * 1664525 + 1013904223) >>> 0;
    return fSeed / 4294967296;
  };

  const forestTargetCount = isMobile ? 220 : 260;
  for (let i = 0; i < forestTargetCount * 3 && forestSpots.length < forestTargetCount; i++) {
    const ang = fRand() * Math.PI * 2;
    const dist = 13.5 + fRand() * 16.5;
    if (Math.sin(ang) > 0.52 && Math.abs(Math.cos(ang)) < 0.65 && dist < 25) continue;
    const fx = Math.cos(ang) * dist;
    const fz = Math.sin(ang) * dist;
    if (chaletPlacements.some((c) => Math.hypot(c.x - fx, c.z - fz) < 3.1)) continue;

    const fy = terrainHeightAt(fx, fz) - 0.15;
    if (fy - BASE_Y > 2.2) continue;
    const s = 0.72 + fRand() * 0.85;
    fDummy.position.set(fx, fy, fz);
    fDummy.rotation.set(0, fRand() * Math.PI * 2, 0);
    fDummy.scale.set(s, s * (0.9 + fRand() * 0.3), s);
    fDummy.updateMatrix();
    forestSpots.push(fDummy.matrix.clone());
  }

  const forestInst = new THREE.InstancedMesh(mergedSpruceGeom, forestFoliageMat, forestSpots.length);
  forestInst.castShadow = true;
  forestInst.receiveShadow = true;
  forestSpots.forEach((m, idx) => forestInst.setMatrixAt(idx, m));
  forestInst.instanceMatrix.needsUpdate = true;
  group.add(forestInst);

  // ==================== 6. REALISTIC 4-VARIANT CRYSTALLINE GPU SNOWFALL + GROUND DIAMOND GLINTS ====================
  const snowflakeAtlasTex = createSnowflakeAtlasTexture();
  const snowUniforms = {
    uTime: { value: 0 },
    uAtlas: { value: snowflakeAtlasTex },
    uPixelRatio: { value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2.0) },
  };

  // Multi-depth authentic winter snowfall: fine distant powder + tumbling hexagonal dendrites + fluttering puffs!
  const totalSnowCount = isMobile ? 700 : 820;
  const sPos = new Float32Array(totalSnowCount * 3);
  const sMeta = new Float32Array(totalSnowCount * 4); // x: fallSpeed, y: flutterAmp, z: pointSize, w: baseOpacity
  const sSpin = new Float32Array(totalSnowCount * 4); // x: atlasIndex (0..3), y: rotSpeed, z: initPhase, w: windDrift

  for (let i = 0; i < totalSnowCount; i++) {
    const r = i / totalSnowCount;
    // 48% fine far powder, 38% crisp mid dendrites, 14% soft near crystal flakes (never giant blobby balls!)
    const layer = r < 0.48 ? 0 : r < 0.86 ? 1 : 2;
    const spread = layer === 0 ? 44 : layer === 1 ? 26 : 16;

    sPos[i * 3] = (Math.random() - 0.5) * spread;
    sPos[i * 3 + 1] = Math.random() * 19.0;
    sPos[i * 3 + 2] = (Math.random() - 0.5) * spread;

    sMeta[i * 4] =
      layer === 0
        ? 0.52 + Math.random() * 0.34
        : layer === 1
        ? 0.82 + Math.random() * 0.46
        : 1.15 + Math.random() * 0.55;
    sMeta[i * 4 + 1] =
      layer === 0 ? 0.38 : layer === 1 ? 0.65 + Math.random() * 0.35 : 0.85 + Math.random() * 0.45;
    sMeta[i * 4 + 2] =
      layer === 0
        ? 6.5 + Math.random() * 3.5
        : layer === 1
        ? 11.5 + Math.random() * 5.0
        : 16.5 + Math.random() * 6.5;
    sMeta[i * 4 + 3] =
      layer === 0 ? 0.46 + Math.random() * 0.22 : layer === 1 ? 0.68 + Math.random() * 0.24 : 0.62 + Math.random() * 0.25;

    // Assign natural snowflake crystal variant (distant prefers puffs/plates, mid/near prefers crisp dendrites!)
    const atlasIdx =
      layer === 0
        ? Math.random() < 0.6 ? 3 : 2
        : Math.floor(Math.random() * 4);
    sSpin[i * 4] = atlasIdx;
    sSpin[i * 4 + 1] = (Math.random() - 0.5) * 2.1; // Gentle physical tumbling rotation
    sSpin[i * 4 + 2] = Math.random() * Math.PI * 2;
    sSpin[i * 4 + 3] = 0.28 + Math.random() * 0.42; // Gentle consistent Nordic winter cross-breeze
  }

  const gpuSnowGeom = new THREE.BufferGeometry();
  gpuSnowGeom.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  gpuSnowGeom.setAttribute('aMeta', new THREE.BufferAttribute(sMeta, 4));
  gpuSnowGeom.setAttribute('aSpin', new THREE.BufferAttribute(sSpin, 4));

  const gpuSnowMat = new THREE.ShaderMaterial({
    uniforms: snowUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute vec4 aMeta;
      attribute vec4 aSpin;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vAngle;
      varying vec2 vTileOffset;
      varying float vGlint;

      void main() {
        vec3 p = position;
        float h = 19.0;
        float localY = mod(p.y - uTime * aMeta.x + h * 100.0, h);
        p.y = ${BASE_Y.toFixed(2)} + localY;

        // Organic layered winter turbulence & gentle cross-wind breeze (wrapped cleanly!)
        float ph = aSpin.z;
        float breeze = uTime * aSpin.w;
        float flutterX = sin(uTime * 0.85 + ph + localY * 0.45) * aMeta.y
                       + sin(uTime * 1.95 + ph * 2.1) * (aMeta.y * 0.28);
        float flutterZ = cos(uTime * 0.72 + ph * 1.3 + localY * 0.35) * (aMeta.y * 0.75);

        p.x = mod(p.x + breeze + flutterX + 24.0, 48.0) - 24.0;
        p.z += flutterZ;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float depthScale = 10.5 / max(-mv.z, 2.2);
        gl_PointSize = clamp(aMeta.z * uPixelRatio * depthScale, 2.2, 34.0);

        // Smooth sky spawn fade-in & ground touchdown fade-out (zero popping!)
        float groundFade = smoothstep(0.0, 0.9, localY);
        float skyFade = 1.0 - smoothstep(h - 2.4, h, localY);
        // Subtle distance haze & moonlight crystal shimmer
        float glint = 0.86 + 0.26 * sin(uTime * 3.2 + ph * 3.7);
        vAlpha = aMeta.w * groundFade * skyFade;
        vAngle = uTime * aSpin.y + ph;
        vGlint = glint;

        float idx = floor(aSpin.x + 0.5);
        vTileOffset = vec2(mod(idx, 2.0) * 0.5, floor(idx / 2.0) * 0.5);

        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D uAtlas;
      varying float vAlpha;
      varying float vAngle;
      varying vec2 vTileOffset;
      varying float vGlint;

      void main() {
        // Rotate UV smoothly inside the 2x2 crystal atlas cell so each snowflake tumbles in mid-air!
        vec2 centered = gl_PointCoord - 0.5;
        float c = cos(vAngle);
        float s = sin(vAngle);
        vec2 rotUv = vec2(centered.x * c - centered.y * s, centered.x * s + centered.y * c) + 0.5;

        // Soft circular clip inside tile so rotated corners never bleed from adjacent atlas tiles
        if (rotUv.x < 0.04 || rotUv.x > 0.96 || rotUv.y < 0.04 || rotUv.y > 0.96) discard;

        vec2 atlasUv = vTileOffset + rotUv * 0.5;
        vec4 tex = texture2D(uAtlas, atlasUv);
        if (tex.a < 0.05) discard;

        // Crisp icy-white with delicate arctic moonlight blue tint
        vec3 snowCol = mix(vec3(0.88, 0.94, 1.0), vec3(1.0, 0.99, 0.97), clamp(vGlint - 0.5, 0.0, 1.0));
        gl_FragColor = vec4(snowCol * vGlint, tex.a * vAlpha);
      }
    `,
  });

  const gpuSnowPoints = new THREE.Points(gpuSnowGeom, gpuSnowMat);
  gpuSnowPoints.frustumCulled = false;
  group.add(gpuSnowPoints);

  // Subtle Ground Snow-Diamond Micro-Glints (pinpoint ice crystals twinkling on the fresh snowbanks!)
  const glintCount = isMobile ? 160 : 180;
  const gPos = new Float32Array(glintCount * 3);
  const gPhase = new Float32Array(glintCount);
  for (let i = 0; i < glintCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 3.7 + Math.random() * 14.5;
    const gx = Math.cos(ang) * dist;
    const gz = Math.sin(ang) * dist;
    gPos[i * 3] = gx;
    gPos[i * 3 + 1] = terrainHeightAt(gx, gz) + 0.045;
    gPos[i * 3 + 2] = gz;
    gPhase[i] = Math.random() * Math.PI * 2;
  }
  const glintGeom = new THREE.BufferGeometry();
  glintGeom.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  glintGeom.setAttribute('aPhase', new THREE.BufferAttribute(gPhase, 1));
  const glintUniforms = {
    uTime: { value: 0 },
    uMap: { value: glowSpriteTex },
    uPixelRatio: snowUniforms.uPixelRatio,
  };
  const groundGlints = new THREE.Points(
    glintGeom,
    new THREE.ShaderMaterial({
      uniforms: glintUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vSpark;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          // Sharp intermittent diamond sparkle blink as light hits tiny surface ice crystals
          float wave = max(0.0, sin(uTime * 2.1 + aPhase * 5.0 + mv.x * 0.6));
          float w2 = wave * wave;
          float w4 = w2 * w2;
          vSpark = w4 * w4;
          gl_PointSize = (4.5 + vSpark * 7.5) * uPixelRatio * (10.0 / max(-mv.z, 2.5));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        varying float vSpark;
        void main() {
          if (vSpark < 0.04) discard;
          vec4 tex = texture2D(uMap, gl_PointCoord);
          gl_FragColor = vec4(0.92, 0.97, 1.0, tex.a * vSpark * 0.72);
        }
      `,
    })
  );
  group.add(groundGlints);

  const smokeAttr = smokeGeom.getAttribute('position') as THREE.BufferAttribute;
  let lastSmokeTick = -1;

  const update = (elapsed: number) => {
    auroraUniforms.uTime.value = elapsed;
    snowUniforms.uTime.value = elapsed;
    glintUniforms.uTime.value = elapsed;

    // Update tiny 42-point chimney smoke at ~20Hz (imperceptible difference, cuts CPU work!)
    if (elapsed - lastSmokeTick >= 0.05) {
      lastSmokeTick = elapsed;
      const sArr = smokeAttr.array as Float32Array;
      for (let i = 0; i < smokeTotal; i++) {
        const ch = chimneyWorldOrigins[i % chimneyWorldOrigins.length];
        const cycle = (smokeSeeds[i] + elapsed * 0.11) % 1;
        sArr[i * 3] = ch.x + Math.sin(elapsed * 0.8 + i) * 0.22 + cycle * 0.65;
        sArr[i * 3 + 1] = ch.y + cycle * 3.6;
        sArr[i * 3 + 2] = ch.z + Math.cos(elapsed * 0.6 + i) * 0.18;
      }
      smokeAttr.needsUpdate = true;
    }
  };

  return { group, update };
}
