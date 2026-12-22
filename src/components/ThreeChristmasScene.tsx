import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { COLOR_THEMES } from '../data/clubData';
import { soundEngine } from '../lib/soundEngine';
import { buildChiikawaFriends } from '../scene3d/buildChiikawaFriends';
import { buildAAAHeroChristmasTree } from '../scene3d/buildHeroTree';
import { buildAAAOrnamentMesh, setSharedOrnamentBumpMap } from '../scene3d/buildOrnaments';
import { buildAAAWinterWorld } from '../scene3d/buildWinterWorld';
import {
  createGlowSpriteTexture,
  createHolidayEnvironment,
  createOrnamentFiligreeBumpMap,
  createSnowDetailMap,
} from '../scene3d/proceduralTextures';
import { DepartmentId, WishItem } from '../types';

interface ThreeChristmasSceneProps {
  wishes: WishItem[];
  selectedWishId: string | null;
  flyingWishId: string | null;
  filterDepartment: DepartmentId | 'all';
  searchQuery: string;
  highQualityEffects: boolean;
  interactive: boolean;
  onSelectWish: (wish: WishItem) => void;
}

interface HoverTooltip {
  wish: WishItem;
  x: number;
  y: number;
}

interface OrnamentInstance {
  wishId: string;
  group: THREE.Group;
  targetPos: THREE.Vector3;
  startPos: THREE.Vector3;
  flyProgress: number;
  phase: number;
  azimuth: number;
  baseScale: number;
}

/**
 * Golden-angle conical spiral matching the exact outer bough profile of buildAAAHeroChristmasTree
 * so every wish ornament hangs naturally from a real pine branch tip without overlapping.
 */
function computeTreeOrnamentPosition(
  slotIndex: number,
  totalCount: number
): { pos: THREE.Vector3; azimuth: number } {
  const goldenAngle = 2.39996323;
  const idx = Math.max(0, slotIndex - 1);
  const effectiveMax = Math.max(20, totalCount + 4);

  const rawU = ((idx * 0.6180339887) % 1 + (idx / effectiveMax) * 0.32) % 0.84;
  const u = 0.08 + rawU * 0.88; // Keep away from trunk skirt & topper spire
  const y = -2.55 + u * 6.25;
  const tTree = THREE.MathUtils.clamp((y + 2.85) / 6.95, 0, 1);
  // Hang ornaments cleanly proud of the outer pine needle tips so every bell, bauble, star & gift gleams unobstructed!
  const branchTipRadius = (1 - Math.pow(tTree, 0.94)) * 3.08 + 0.36;
  const theta = idx * goldenAngle;

  return {
    pos: new THREE.Vector3(Math.cos(theta) * branchTipRadius, y, Math.sin(theta) * branchTipRadius),
    azimuth: theta,
  };
}

// Subtle linear-space cinematic vignette before OutputPass tone mapping
const CinematicVignetteShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uDarkness: { value: 0.34 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uDarkness;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 dist = (vUv - 0.5) * vec2(1.12, 1.0);
      float vig = smoothstep(0.86, 0.28, length(dist));
      texel.rgb *= mix(1.0 - uDarkness, 1.0, vig);
      gl_FragColor = texel;
    }
  `,
};

export const ThreeChristmasScene: React.FC<ThreeChristmasSceneProps> = ({
  wishes,
  selectedWishId,
  flyingWishId,
  filterDepartment,
  searchQuery,
  highQualityEffects,
  interactive,
  onSelectWish,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverTooltip | null>(null);

  const wishesRef = useRef<WishItem[]>(wishes);
  wishesRef.current = wishes;
  const onSelectRef = useRef(onSelectWish);
  onSelectRef.current = onSelectWish;
  const interactiveRef = useRef(interactive);
  interactiveRef.current = interactive;
  const highQualityRef = useRef(highQualityEffects);
  highQualityRef.current = highQualityEffects;
  const selectedIdRef = useRef<string | null>(selectedWishId);
  selectedIdRef.current = selectedWishId;
  const filterRef = useRef<{ dept: DepartmentId | 'all'; q: string }>({
    dept: filterDepartment,
    q: searchQuery.trim().toLowerCase(),
  });
  filterRef.current = { dept: filterDepartment, q: searchQuery.trim().toLowerCase() };

  const ornamentsGroupRef = useRef<THREE.Group | null>(null);
  const ornamentMapRef = useRef<Map<string, OrnamentInstance>>(new Map());
  const cameraGoalAzimuthRef = useRef<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.6 : 2);

    // ==================== 1. RENDERER, HDR IBL & SHADOW MAPS ====================
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060d24, 0.012);

    // Image-Based Lighting (PMREM Holiday Night & Warm Hearth Studio) -> real metal & crystal reflections!
    const envTexture = createHolidayEnvironment(renderer);
    scene.environment = envTexture;
    scene.environmentIntensity = 0.82;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 220);
    camera.position.set(0, 1.55, isMobile ? 16.4 : 14.2);

    // ==================== 2. CANONICAL POSTPROCESSING (RenderPass -> Bloom -> SMAA -> OutputPass) ====================
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    // HDR-thresholded Bloom (threshold 1.02 -> ONLY true HDR emissives glow; zero whitewash!)
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      isMobile ? 0.36 : 0.44,
      0.35,
      1.02
    );
    composer.addPass(bloomPass);

    if (!isMobile) {
      composer.addPass(new SMAAPass(width * dpr, height * dpr));
    }

    // OutputPass applies ACESFilmicToneMapping + linear-to-sRGB conversion properly once!
    composer.addPass(new OutputPass());

    // ==================== 3. ORBIT CONTROLS ====================
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.target.set(0, 0.72, 0);
    controls.minDistance = 6.2;
    controls.maxDistance = 19.5;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.505;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.42;

    // ==================== 4. CINEMATIC MIDNIGHT CHIAROSCURO LIGHTING ====================
    // Moody royal midnight arctic sky + warm dark ground bounce
    const hemiLight = new THREE.HemisphereLight(0x4f7fd8, 0x1c1318, 0.38);
    scene.add(hemiLight);

    // Cool silver-blue full moonlight casting crisp soft PCF shadows across the snow valley
    const moonDirLight = new THREE.DirectionalLight(0x93c5fd, 0.95);
    moonDirLight.position.set(15, 21, -16);
    moonDirLight.target.position.set(0, 0, 0);
    moonDirLight.castShadow = true;
    moonDirLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    const sCam = moonDirLight.shadow.camera;
    sCam.left = -18;
    sCam.right = 18;
    sCam.top = 18;
    sCam.bottom = -18;
    sCam.near = 2;
    sCam.far = 56;
    sCam.updateProjectionMatrix();
    moonDirLight.shadow.normalBias = 0.025;
    moonDirLight.shadow.bias = -0.0002;
    moonDirLight.shadow.intensity = 0.72;
    scene.add(moonDirLight, moonDirLight.target);

    // Gentle warm golden plaza key so metallic bells & crystal baubles facing camera catch rich specular highlights
    const warmFrontKey = new THREE.DirectionalLight(0xffcf86, 0.48);
    warmFrontKey.position.set(-7, 6, 11);
    scene.add(warmFrontKey);

    // ==================== 5. BUILD PROCEDURAL MAPS, WINTER WORLD & HERO TREE ====================
    const glowSpriteTex = createGlowSpriteTexture();
    const snowDetailTex = createSnowDetailMap();
    const filigreeBumpTex = createOrnamentFiligreeBumpMap();
    setSharedOrnamentBumpMap(filigreeBumpTex);

    const winterWorld = buildAAAWinterWorld(isMobile, glowSpriteTex, snowDetailTex);
    scene.add(winterWorld.group);

    const heroTree = buildAAAHeroChristmasTree(isMobile, glowSpriteTex, snowDetailTex);
    scene.add(heroTree.group);

    const chiikawaFriends = buildChiikawaFriends(isMobile, snowDetailTex);
    scene.add(chiikawaFriends.group);

    const ornamentsGroup = new THREE.Group();
    scene.add(ornamentsGroup);
    ornamentsGroupRef.current = ornamentsGroup;

    // ==================== 6. RAYCASTING (HOVER & CLICK ORNAMENTS) ====================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let hoveredWishId: string | null = null;

    const findWishFromObject = (obj: THREE.Object3D | null): string | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData && cur.userData.wishId) {
          return cur.userData.wishId as string;
        }
        cur = cur.parent;
      }
      return null;
    };

    const handlePointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
      cameraGoalAzimuthRef.current = null;
    };

    const handlePointerMove = (ev: PointerEvent) => {
      if (!interactiveRef.current) {
        setHoverInfo(null);
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(ornamentsGroup.children, true);
      if (hits.length > 0) {
        const wId = findWishFromObject(hits[0].object);
        const found = wId ? wishesRef.current.find((w) => w.id === wId) : undefined;
        if (found) {
          hoveredWishId = found.id;
          renderer.domElement.style.cursor = 'pointer';
          setHoverInfo({ wish: found, x: ev.clientX, y: ev.clientY });
          return;
        }
      }
      hoveredWishId = null;
      renderer.domElement.style.cursor = 'grab';
      setHoverInfo(null);
    };

    const handlePointerUp = (ev: PointerEvent) => {
      if (!interactiveRef.current) return;
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 7) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(ornamentsGroup.children, true);
      if (hits.length > 0) {
        const wId = findWishFromObject(hits[0].object);
        const found = wId ? wishesRef.current.find((w) => w.id === wId) : undefined;
        if (found) {
          soundEngine.playOrnamentSelectSfx();
          onSelectRef.current(found);
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerup', handlePointerUp);

    // ==================== 7. FRAME ANIMATION LOOP ====================
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      winterWorld.update(elapsed);
      heroTree.update(elapsed);
      chiikawaFriends.update(elapsed);

      const { dept, q } = filterRef.current;
      const selId = selectedIdRef.current;
      const wishLookup = new Map(wishesRef.current.map((w) => [w.id, w]));

      ornamentMapRef.current.forEach((inst) => {
        const w = wishLookup.get(inst.wishId);
        const matchesDept = dept === 'all' || w?.department === dept;
        const matchesSearch =
          !q ||
          (w?.author_name.toLowerCase().includes(q) ?? false) ||
          (w?.message.toLowerCase().includes(q) ?? false);
        const isMatch = matchesDept && matchesSearch;

        if (inst.flyProgress < 1) {
          inst.flyProgress = Math.min(1, inst.flyProgress + dt * 0.92);
          const t = 1 - Math.pow(1 - inst.flyProgress, 3);
          const mid = inst.startPos
            .clone()
            .lerp(inst.targetPos, 0.5)
            .add(new THREE.Vector3(0, 2.3, 1.8));
          const p1 = inst.startPos.clone().lerp(mid, t);
          const p2 = mid.clone().lerp(inst.targetPos, t);
          inst.group.position.copy(p1.lerp(p2, t));
        } else {
          const gentleBob = Math.sin(elapsed * 1.6 + inst.phase) * 0.025;
          inst.group.position.set(inst.targetPos.x, inst.targetPos.y + gentleBob, inst.targetPos.z);
        }

        // Face outward radially from tree trunk + natural wind pendulum swing (physical ornament feel!)
        inst.group.rotation.y = -inst.azimuth + Math.PI / 2 + Math.sin(elapsed * 0.9 + inst.phase) * 0.16;
        inst.group.rotation.z = Math.sin(elapsed * 1.45 + inst.phase) * 0.065;
        inst.group.rotation.x = Math.cos(elapsed * 1.2 + inst.phase) * 0.045;

        const isHovered = hoveredWishId === inst.wishId;
        const isSelected = selId === inst.wishId;
        let goalScale = isMatch ? 1.24 : 0.45;
        if (isSelected) goalScale = 1.68 + Math.sin(elapsed * 5) * 0.07;
        else if (isHovered) goalScale = 1.52;
        else if (q && isMatch) goalScale = 1.55 + Math.sin(elapsed * 4) * 0.08;

        inst.baseScale += (goalScale - inst.baseScale) * 0.14;
        inst.group.scale.setScalar(inst.baseScale);
      });

      if (cameraGoalAzimuthRef.current !== null) {
        controls.autoRotate = false;
        const offset = camera.position.clone().sub(controls.target);
        const spherical = new THREE.Spherical().setFromVector3(offset);
        let diff = cameraGoalAzimuthRef.current - spherical.theta;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < 0.015) {
          cameraGoalAzimuthRef.current = null;
        } else {
          spherical.theta += diff * 0.075;
          offset.setFromSpherical(spherical);
          camera.position.copy(controls.target).add(offset);
        }
      } else {
        controls.autoRotate = interactiveRef.current && !selId;
      }

      controls.update();

      bloomPass.enabled = highQualityRef.current;
      composer.render();
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      chiikawaFriends.dispose();
      envTexture.dispose();
      glowSpriteTex.dispose();
      snowDetailTex.dispose();
      filigreeBumpTex.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
      ornamentMapRef.current.clear();
    };
  }, []);

  // Sync dynamic wishes into AAA PBR 3D ornaments on the tree
  useEffect(() => {
    const group = ornamentsGroupRef.current;
    if (!group) return;

    const activeIds = new Set(wishes.map((w) => w.id));

    ornamentMapRef.current.forEach((inst, id) => {
      if (!activeIds.has(id)) {
        group.remove(inst.group);
        ornamentMapRef.current.delete(id);
      }
    });

    wishes.forEach((w, idx) => {
      const slot = w.slot_index || idx + 1;
      const { pos: targetPos, azimuth } = computeTreeOrnamentPosition(slot, wishes.length);
      const existing = ornamentMapRef.current.get(w.id);

      if (existing) {
        existing.targetPos.copy(targetPos);
        existing.azimuth = azimuth;
      } else {
        const theme = COLOR_THEMES[w.color_theme] || COLOR_THEMES.gold;
        const meshGroup = buildAAAOrnamentMesh(w.ornament_type, theme.hex, theme.emissiveHex);
        meshGroup.userData = { wishId: w.id };

        const shouldFlyIn = flyingWishId === w.id || Boolean(w.isNew);
        const startPos = shouldFlyIn
          ? new THREE.Vector3(0, -1.5, 6.8)
          : targetPos.clone();

        meshGroup.position.copy(startPos);
        group.add(meshGroup);

        ornamentMapRef.current.set(w.id, {
          wishId: w.id,
          group: meshGroup,
          targetPos,
          startPos,
          flyProgress: shouldFlyIn ? 0 : 1,
          phase: (slot * 1.37) % (Math.PI * 2),
          azimuth,
          baseScale: shouldFlyIn ? 0.2 : 1,
        });

        if (flyingWishId === w.id) {
          cameraGoalAzimuthRef.current = Math.atan2(targetPos.x, targetPos.z);
        }
      }
    });
  }, [wishes, flyingWishId]);

  useEffect(() => {
    if (!selectedWishId) return;
    const inst = ornamentMapRef.current.get(selectedWishId);
    if (inst) {
      cameraGoalAzimuthRef.current = Math.atan2(inst.targetPos.x, inst.targetPos.z);
    }
  }, [selectedWishId]);

  return (
    <div className="relative w-full h-full select-none">
      <div ref={containerRef} className="w-full h-full" />
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 56%, rgba(3,6,20,0.46) 100%)',
        }}
        aria-hidden="true"
      />

      {hoverInfo && interactive && (
        <div
          className="fixed pointer-events-none z-30 px-3.5 py-2 rounded-2xl liquid-glass-dock text-xs text-slate-100 transition-opacity duration-150"
          style={{
            left: Math.min(hoverInfo.x + 14, window.innerWidth - 235),
            top: Math.max(hoverInfo.y - 48, 14),
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: COLOR_THEMES[hoverInfo.wish.color_theme]?.hex || '#FBBF24',
                boxShadow: `0 0 8px ${COLOR_THEMES[hoverInfo.wish.color_theme]?.hex || '#FBBF24'}`,
              }}
            />
            <span className="font-semibold text-white truncate max-w-[185px]">
              {hoverInfo.wish.is_anonymous ? 'Ngôi sao ẩn danh' : hoverInfo.wish.author_name}
            </span>
          </div>
          <div className="text-[11px] text-slate-300/90 mt-0.5 pl-4">
            Chạm để mở lá thư Giáng sinh
          </div>
        </div>
      )}
    </div>
  );
};
