import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { getWinterTerrainHeightAt } from './buildWinterWorld';

export type ChiikawaId = 'chiikawa' | 'hachiware' | 'usagi';

export interface ChiikawaFriendsController {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

interface AnimatedCharacter {
  root: THREE.Group;
  baseY: number;
  baseRotY: number;
  phase: number;
  hopAmp: number;
  hopSpeed: number;
  swayAmp: number;
  swaySpeed: number;
  skateRadius?: number;
  skateCenterX?: number;
  skateCenterZ?: number;
}

/**
 * Creates a cozy knitted holiday scarf wrapped cleanly around a unit-height Chiikawa character's neck.
 */
function createMiniScarf(colorHex: number, trimHex: number): THREE.Group {
  const scarf = new THREE.Group();
  const fabricMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.78,
    metalness: 0.02,
    sheen: 0.9,
    sheenColor: new THREE.Color(0xffffff),
    sheenRoughness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: trimHex,
    roughness: 0.55,
    metalness: 0.35,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 10, 24), fabricMat);
  ring.rotation.x = Math.PI / 2;
  scarf.add(ring);

  // Cute hanging scarf tail + gold bell charm
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.25, 0.045), fabricMat);
  tail.position.set(0.16, -0.14, 0.24);
  tail.rotation.set(0.18, 0.3, -0.18);
  scarf.add(tail);

  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), trimMat);
  bell.position.set(0.0, -0.02, 0.32);
  scarf.add(bell);

  return scarf;
}

/**
 * Creates a plush velvet & fluffy fur miniature Santa Hat tailored for cute round heads & ears.
 */
function createMiniSantaHat(
  hatColorHex: number,
  snowBumpTex?: THREE.Texture
): THREE.Group {
  const hat = new THREE.Group();

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: hatColorHex,
    roughness: 0.68,
    metalness: 0.02,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.4,
  });
  const furMat = new THREE.MeshStandardMaterial({
    color: 0xfefefe,
    roughness: 0.92,
    bumpMap: snowBumpTex ?? null,
    bumpScale: 0.015,
  });

  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.048, 12, 24), furMat);
  brim.rotation.x = Math.PI / 2;
  hat.add(brim);

  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.34, 20), velvetMat);
  cone.position.set(0.03, 0.16, -0.01);
  cone.rotation.z = -0.26;
  hat.add(cone);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.06, 0.28, -0.01),
    new THREE.Vector3(0.17, 0.29, -0.02),
    new THREE.Vector3(0.24, 0.19, -0.03),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.042, 8, false), velvetMat);
  hat.add(tail);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 14), furMat);
  pom.position.set(0.25, 0.17, -0.03);
  hat.add(pom);

  return hat;
}

/**
 * Creates a tiny glowing festive star wand for cheerful Usagi!
 */
function createMiniStarWand(): THREE.Group {
  const wand = new THREE.Group();
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.018, 0.36, 8),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55, metalness: 0.25 })
  );
  handle.position.y = 0.18;

  const starCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.75, 0.72) })
  );
  starCore.position.y = 0.39;
  starCore.scale.set(1.0, 1.0, 0.5);

  wand.add(handle, starCore);
  return wand;
}

/**
 * Loads `chiikawa-and-friends.fbx` + `expression.png`, upgrades every material slot
 * to soft plush PBR + authentic hand-drawn chocolate Solidify outlines + crisp facial expressions,
 * dresses Chiikawa, Hachiware & Usagi in cozy Christmas hats/scarves, and arranges them
 * around the 3D Hero Christmas Tree & Nordic Winter Village!
 */
export function buildChiikawaFriends(
  isMobile: boolean,
  snowBumpTex?: THREE.Texture
): ChiikawaFriendsController {
  const group = new THREE.Group();
  const animatedList: AnimatedCharacter[] = [];
  const BASE_Y = -3.35;
  let disposed = false;

  // Shared handcrafted storybook materials
  const outlineMat = new THREE.MeshBasicMaterial({
    color: 0x3a221a,
    side: THREE.FrontSide, // FBX Solidify outline hull normals point inward -> FrontSide draws crisp silhouette!
  });

  const plushMat = (hex: number, sheenHex: number, emissiveHex = 0x261a14) =>
    new THREE.MeshPhysicalMaterial({
      color: hex,
      emissive: emissiveHex,
      emissiveIntensity: 0.22, // Subtle warm bounce so pastel characters glow softly in moonlight!
      roughness: 0.78,
      metalness: 0.02,
      sheen: 0.85,
      sheenColor: new THREE.Color(sheenHex),
      sheenRoughness: 0.52,
      envMapIntensity: 0.75,
    });

  const chiikawaBodyMat = plushMat(0xfffaf3, 0xffe4e6, 0x2c2019);
  const hachiwareBodyMat = plushMat(0xffffff, 0xe0f2fe, 0x282220);
  const hachiwareBlueMat = plushMat(0x6fb7e9, 0xbae6fd, 0x102a43);
  const usagiBodyMat = plushMat(0xfce397, 0xfef3c7, 0x332510);
  const usagiEarPinkMat = plushMat(0xf7a8be, 0xfce7f3, 0x33151f);
  const usagiTailWhiteMat = plushMat(0xfffdf7, 0xffffff, 0x2b221a);

  const loadAssets = async () => {
    try {
      const fbxLoader = new FBXLoader();
      const texLoader = new THREE.TextureLoader();

      const [fbxRoot, exprTex] = await Promise.all([
        fbxLoader.loadAsync('/models/chiikawa/chiikawa-and-friends.fbx'),
        texLoader.loadAsync('/models/chiikawa/textures/expression.png'),
      ]);

      if (disposed) {
        exprTex.dispose();
        return;
      }

      exprTex.colorSpace = THREE.SRGBColorSpace;
      exprTex.flipY = true;
      exprTex.anisotropy = 4;
      exprTex.needsUpdate = true;

      // Crisp transparent facial expression overlay (blushing cheeks, round eyes & happy smiles)
      const faceMat = new THREE.MeshBasicMaterial({
        map: exprTex,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });

      // Helper: remap materials & normalize one character mesh so feet sit at y=0, centered at x=0,z=0, height=1.0
      const extractNormalizedCharacter = (
        meshName: string,
        charType: ChiikawaId
      ): THREE.Group | null => {
        const mesh = fbxRoot.getObjectByName(meshName) as THREE.Mesh | undefined;
        if (!mesh) return null;

        // Re-skin body & child face meshes
        const applyCharMaterials = (node: THREE.Object3D) => {
          if (!(node as THREE.Mesh).isMesh) return;
          const m = node as THREE.Mesh;
          const origMats = Array.isArray(m.material) ? m.material : [m.material];
          const isFaceOverlay =
            m.name.toLowerCase().includes('mouth') || m.name.toLowerCase().includes('eyes');

          if (isFaceOverlay) {
            m.material = faceMat;
            m.castShadow = false;
            m.receiveShadow = false;
            m.renderOrder = 2;
            return;
          }

          const mapped = origMats.map((om) => {
            const n = (om?.name || '').toLowerCase();
            // Inverted-hull Blender Solidify outlines
            if (n.startsWith('material')) return outlineMat;

            if (charType === 'chiikawa') {
              return chiikawaBodyMat;
            }
            if (charType === 'hachiware') {
              if (n.includes('hair')) return hachiwareBlueMat;
              return hachiwareBodyMat;
            }
            // usagi
            if (n.includes('ear')) return usagiEarPinkMat;
            if (n.includes('hair')) return usagiTailWhiteMat;
            return usagiBodyMat;
          });

          m.material = Array.isArray(m.material) ? mapped : mapped[0];
          m.castShadow = true;
          m.receiveShadow = true;
        };

        // Detach cleanly into its own template container
        const wrapper = new THREE.Group();
        const cloned = mesh.clone(true);
        cloned.traverse(applyCharMaterials);

        // Reset world offset so character stands centered at origin
        cloned.position.set(0, 0, 0);
        wrapper.add(cloned);
        wrapper.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(wrapper);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxH = Math.max(size.y, 0.001);
        const normScale = 1.0 / maxH;

        cloned.scale.multiplyScalar(normScale);
        cloned.position.set(
          -center.x * normScale,
          -box.min.y * normScale,
          -center.z * normScale
        );

        const template = new THREE.Group();
        template.add(wrapper);
        return template;
      };

      const templates: Record<ChiikawaId, THREE.Group | null> = {
        chiikawa: extractNormalizedCharacter('Chiikawa', 'chiikawa'),
        hachiware: extractNormalizedCharacter('Hachiware', 'hachiware'),
        usagi: extractNormalizedCharacter('Usagi', 'usagi'),
      };

      // Dress up a cloned character with festive holiday gear & place it in the 3D winter world
      const spawnCharacter = (cfg: {
        id: ChiikawaId;
        x: number;
        y: number;
        z: number;
        height: number;
        rotY: number;
        hatColor?: number;
        scarfColor?: number;
        withWand?: boolean;
        phase: number;
        hopAmp: number;
        hopSpeed: number;
        swayAmp: number;
        swaySpeed: number;
        skateRadius?: number;
      }) => {
        const tpl = templates[cfg.id];
        if (!tpl) return;

        const charRoot = new THREE.Group();
        const bodyClone = tpl.clone(true);
        charRoot.add(bodyClone);

        // Attach tailored cozy winter scarf around neck (unit-height coordinates)
        if (cfg.scarfColor !== undefined) {
          const scarf = createMiniScarf(cfg.scarfColor, 0xfbbf24);
          const neckY = cfg.id === 'usagi' ? 0.28 : 0.34;
          scarf.position.set(0, neckY, 0.02);
          if (cfg.id === 'usagi') scarf.scale.setScalar(0.84);
          charRoot.add(scarf);
        }

        // Attach plush velvet Santa hat nicely positioned for each character's unique ears!
        if (cfg.hatColor !== undefined) {
          const hat = createMiniSantaHat(cfg.hatColor, snowBumpTex);
          if (cfg.id === 'chiikawa') {
            hat.position.set(0.05, 0.92, 0.02);
            hat.rotation.set(0.06, 0.15, -0.18);
            hat.scale.setScalar(0.95);
          } else if (cfg.id === 'hachiware') {
            hat.position.set(-0.02, 0.88, 0.03);
            hat.rotation.set(0.08, -0.1, 0.12);
            hat.scale.setScalar(0.86);
          } else {
            // Perched snugly on Usagi's right bunny ear!
            hat.position.set(0.088, 0.89, 0.015);
            hat.rotation.set(0.04, 0.1, -0.22);
            hat.scale.setScalar(0.64);
          }
          charRoot.add(hat);
        }

        // Optional festive golden star wand held beside right paw
        if (cfg.withWand) {
          const wand = createMiniStarWand();
          wand.position.set(0.32, 0.22, 0.14);
          wand.rotation.z = -0.35;
          charRoot.add(wand);
        }

        charRoot.scale.setScalar(cfg.height);
        charRoot.position.set(cfg.x, cfg.y, cfg.z);
        charRoot.rotation.y = cfg.rotY;
        group.add(charRoot);

        animatedList.push({
          root: charRoot,
          baseY: cfg.y,
          baseRotY: cfg.rotY,
          phase: cfg.phase,
          hopAmp: cfg.hopAmp,
          hopSpeed: cfg.hopSpeed,
          swayAmp: cfg.swayAmp,
          swaySpeed: cfg.swaySpeed,
          skateRadius: cfg.skateRadius,
          skateCenterX: cfg.x,
          skateCenterZ: cfg.z,
        });
      };

      // ==================== CURATED STORYTELLING PLACEMENTS ====================
      // A. HERO TRIO AT THE CHRISTMAS TREE (Exactly 3 protagonists framing the tree cleanly!)
      // 1. Chiikawa — Front-right of the circular stone tree plaza
      spawnCharacter({
        id: 'chiikawa',
        x: 2.52,
        y: BASE_Y + 0.05,
        z: 2.95,
        height: 0.96,
        rotY: -0.32,
        hatColor: 0xdc2626,
        scarfColor: 0xbe123c,
        phase: 0.2,
        hopAmp: 0.048,
        hopSpeed: 2.5,
        swayAmp: 0.075,
        swaySpeed: 1.7,
      });

      // 2. Hachiware — Front-left of the circular stone tree plaza (symmetrical balance with Chiikawa!)
      spawnCharacter({
        id: 'hachiware',
        x: -2.52,
        y: BASE_Y + 0.05,
        z: 2.95,
        height: 0.98,
        rotY: 0.32,
        hatColor: 0xb91c1c,
        scarfColor: 0xd97706,
        phase: 1.5,
        hopAmp: 0.055,
        hopSpeed: 2.8,
        swayAmp: 0.082,
        swaySpeed: 1.9,
      });

      // 3. Usagi — Cheerful bunny with glowing star wand on the left-flank of the tree & gift sleigh!
      spawnCharacter({
        id: 'usagi',
        x: -3.72,
        y: BASE_Y + 0.02,
        z: 1.78,
        height: 1.22,
        rotY: 0.58,
        hatColor: 0x059669,
        scarfColor: 0x0f766e,
        withWand: true,
        phase: 2.7,
        hopAmp: 0.105,
        hopSpeed: 3.5,
        swayAmp: 0.1,
        swaySpeed: 2.2,
      });

      // B. SCATTERED VILLAGE DISCOVERIES (Spread naturally around the surrounding snowy village!)
      // 4. Right-Side Snowman Companion (Usagi standing spaciously beside the snowman & right lantern)
      spawnCharacter({
        id: 'usagi',
        x: 5.75,
        y: getWinterTerrainHeightAt(5.75, 1.05) + 0.02,
        z: 1.05,
        height: 1.12,
        rotY: -0.82,
        hatColor: 0xdc2626,
        scarfColor: 0x7c3aed,
        phase: 0.9,
        hopAmp: 0.078,
        hopSpeed: 3.1,
        swayAmp: 0.09,
        swaySpeed: 2.0,
      });

      // 5. Frozen Mirror-Ice Pond Solo Skater (Hachiware gliding smoothly on the left pond)
      spawnCharacter({
        id: 'hachiware',
        x: -5.85,
        y: BASE_Y - 0.05,
        z: -3.75,
        height: 0.9,
        rotY: 0.65,
        hatColor: 0x0284c7,
        scarfColor: 0xdc2626,
        phase: 0.0,
        hopAmp: 0.024,
        hopSpeed: 2.2,
        swayAmp: 0.12,
        swaySpeed: 1.5,
        skateRadius: 0.68,
      });

      // 6. Left-Back Chalet Porch Visitor (Chiikawa basking in the warm chalet lantern glow!)
      spawnCharacter({
        id: 'chiikawa',
        x: -8.15,
        y: getWinterTerrainHeightAt(-8.15, -7.65) + 0.02,
        z: -7.65,
        height: 0.92,
        rotY: 0.78,
        hatColor: 0xe11d48,
        scarfColor: 0xf59e0b,
        phase: 3.1,
        hopAmp: 0.045,
        hopSpeed: 2.4,
        swayAmp: 0.08,
        swaySpeed: 1.6,
      });

      // 7. Mid-Right Streetlamp & Chalet Path Greeter (Chiikawa under warm right lantern!)
      spawnCharacter({
        id: 'chiikawa',
        x: 7.25,
        y: getWinterTerrainHeightAt(7.25, -5.25) + 0.02,
        z: -5.25,
        height: 0.92,
        rotY: -0.95,
        hatColor: 0xdc2626,
        scarfColor: 0x059669,
        phase: 4.2,
        hopAmp: 0.05,
        hopSpeed: 2.6,
        swayAmp: 0.08,
        swaySpeed: 1.8,
      });

      // 8 & 9. Rear Village Market String-Light Explorers (360° orbit discovery!)
      if (!isMobile) {
        spawnCharacter({
          id: 'hachiware',
          x: -3.25,
          y: getWinterTerrainHeightAt(-3.25, -7.15) + 0.02,
          z: -7.15,
          height: 0.94,
          rotY: 0.25,
          hatColor: 0xd97706,
          scarfColor: 0xbe123c,
          phase: 5.1,
          hopAmp: 0.055,
          hopSpeed: 2.9,
          swayAmp: 0.085,
          swaySpeed: 2.0,
        });

        spawnCharacter({
          id: 'usagi',
          x: 3.65,
          y: getWinterTerrainHeightAt(3.65, -7.45) + 0.02,
          z: -7.45,
          height: 1.14,
          rotY: -0.35,
          hatColor: 0x059669,
          scarfColor: 0xd97706,
          phase: 1.9,
          hopAmp: 0.085,
          hopSpeed: 3.2,
          swayAmp: 0.09,
          swaySpeed: 2.1,
        });
      }

      // Soft warm plaza bounce light so the front trio's rosy cheeks & plush fur look cozy and inviting!
      const mascotFillLight = new THREE.PointLight(0xffe0b2, 5.5, 9.5, 1.8);
      mascotFillLight.position.set(0, BASE_Y + 2.2, 5.4);
      group.add(mascotFillLight);
    } catch (err) {
      console.warn('[ChiikawaFriends] Failed to load FBX characters:', err);
    }
  };

  void loadAssets();

  const update = (elapsed: number) => {
    for (let i = 0; i < animatedList.length; i++) {
      const c = animatedList[i];
      // Cheerful rhythmic bounce (always >= 0 so feet never sink below snow!)
      const hop = Math.abs(Math.sin(elapsed * c.hopSpeed + c.phase)) * c.hopAmp;
      c.root.position.y = c.baseY + hop;

      // Playful side-to-side waddle tilt + subtle head turn
      c.root.rotation.z = Math.sin(elapsed * c.swaySpeed + c.phase) * c.swayAmp;

      if (c.skateRadius && c.skateCenterX !== undefined && c.skateCenterZ !== undefined) {
        // Gentle figure-8 / circular glide across the frozen ice pond!
        const t = elapsed * 0.48 + c.phase;
        const nx = c.skateCenterX + Math.cos(t) * c.skateRadius;
        const nz = c.skateCenterZ + Math.sin(t * 2) * (c.skateRadius * 0.45);
        const dx = -Math.sin(t) * c.skateRadius;
        const dz = Math.cos(t * 2) * (c.skateRadius * 0.9);
        c.root.position.x = nx;
        c.root.position.z = nz;
        c.root.rotation.y = Math.atan2(dx, dz);
      } else {
        c.root.rotation.y = c.baseRotY + Math.sin(elapsed * 0.85 + c.phase) * 0.14;
      }
    }
  };

  const dispose = () => {
    disposed = true;
    group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          const std = m as THREE.MeshStandardMaterial;
          if (std.map) std.map.dispose();
          m.dispose();
        });
      }
    });
  };

  return { group, update, dispose };
}
