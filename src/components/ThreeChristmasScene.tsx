import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { COLOR_THEMES } from '../data/clubData';
import { soundEngine } from '../lib/soundEngine';
import { buildChiikawaFriends } from '../scene3d/buildChiikawaFriends';
import { buildAAAHeroChristmasTree, HeroTreeController } from '../scene3d/buildHeroTree';
import {
  buildAAAOrnamentMesh,
  setSharedOrnamentBumpMap,
  setSharedOrnamentGlowTexture,
} from '../scene3d/buildOrnaments';
import { buildAAAWinterWorld } from '../scene3d/buildWinterWorld';
import { buildWishSignboard } from '../scene3d/buildWishSignboard';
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
  onClickSignboard?: () => void;
}

interface HoverTooltip {
  wish?: WishItem;
  isSignboard?: boolean;
  x: number;
  y: number;
}

interface OrnamentInstance {
  wishId: string;
  group: THREE.Group;
  swingPivot: THREE.Object3D;
  auraSprite: THREE.Sprite | null;
  hitMesh: THREE.Object3D | null;
  targetPos: THREE.Vector3;
  startPos: THREE.Vector3;
  flyProgress: number;
  phase: number;
  azimuth: number;
  baseScale: number;
  // Real 2-DOF damped physical pendulum + torsional ribbon spring state (pivoting strictly around top brass hook!)
  swingX: number;
  swingZ: number;
  spinY: number;
  velX: number;
  velZ: number;
  velSpinY: number;
  omega0: number;
  damping: number;
  inertiaScale: number;
}

/**
 * Physical pendulum parameters per Western ornament weight class:
 * heavier gift boxes swing slightly slower & deeper, lighter glass baubles jingle more crisply.
 */
function getOrnamentPhysicsParams(type: WishItem['ornament_type'], phase: number) {
  const jitter = ((phase * 13.7) % 1) * 0.65 - 0.32;
  if (type === 'gift') {
    return { omega0: 5.3 + jitter, damping: 0.16, inertiaScale: 1.15 };
  }
  if (type === 'bell') {
    return { omega0: 6.1 + jitter, damping: 0.15, inertiaScale: 1.04 };
  }
  if (type === 'star') {
    return { omega0: 6.8 + jitter, damping: 0.14, inertiaScale: 0.96 };
  }
  return { omega0: 6.5 + jitter, damping: 0.145, inertiaScale: 1.02 };
}

export const ThreeChristmasScene: React.FC<ThreeChristmasSceneProps> = ({
  wishes,
  selectedWishId,
  flyingWishId,
  filterDepartment,
  searchQuery,
  highQualityEffects,
  interactive,
  onSelectWish,
  onClickSignboard,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoverInfo, setHoverInfo] = useState<HoverTooltip | null>(null);

  const wishesRef = useRef<WishItem[]>(wishes);
  wishesRef.current = wishes;
  const wishLookupRef = useRef<Map<string, WishItem>>(new Map());
  const onSelectRef = useRef(onSelectWish);
  onSelectRef.current = onSelectWish;
  const onClickSignboardRef = useRef(onClickSignboard);
  onClickSignboardRef.current = onClickSignboard;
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

  const heroTreeRef = useRef<HeroTreeController | null>(null);
  const ornamentsGroupRef = useRef<THREE.Group | null>(null);
  const ornamentMapRef = useRef<Map<string, OrnamentInstance>>(new Map());
  const hitTargetsRef = useRef<THREE.Object3D[]>([]);
  const cameraGoalAzimuthRef = useRef<number | null>(null);
  const shadowNeedsUpdateRef = useRef<(() => void) | null>(null);

  // Maintain fast O(1) wish lookup map only when wishes change (zero per-frame Map allocation!)
  useEffect(() => {
    const m = new Map<string, WishItem>();
    for (let i = 0; i < wishes.length; i++) {
      m.set(wishes[i].id, wishes[i]);
    }
    wishLookupRef.current = m;
  }, [wishes]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;
    const isPortrait = width / Math.max(1, height) < 0.78;
    // Crisp Retina clarity on modern phones (up to 2x DPR, with adaptive FPS governor below for older devices!)
    const maxDpr = isMobile ? 2.0 : 1.75;
    let activeDpr = Math.min(window.devicePixelRatio || 1, maxDpr);

    // ==================== 1. RENDERER, SOFT FROZEN SHADOWS & HDR IBL ====================
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(activeDpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.01;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Freeze static shadow map after initial bake -> cinema-grade 1536px soft shadows at 0 per-frame shadow cost!
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    container.appendChild(renderer.domElement);

    const requestShadowBake = () => {
      renderer.shadowMap.needsUpdate = true;
    };
    shadowNeedsUpdateRef.current = requestShadowBake;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060d24, 0.0115);

    const envTexture = createHolidayEnvironment(renderer);
    scene.environment = envTexture;
    scene.environmentIntensity = 0.88;

    // Portrait-aware cinematic camera framing: crisp close scale showing full Tree, Signpost, Chiikawa Trio & Aurora!
    const camera = new THREE.PerspectiveCamera(isPortrait ? 53 : 45, width / height, 0.1, 200);
    camera.position.set(0, isPortrait ? 1.78 : 1.55, isPortrait ? 18.2 : 14.2);

    // ==================== 2. HARDWARE WEBGL2 4x MSAA + HALF-RES BLOOM POSTPROCESSING ====================
    // Multisampled HalfFloat RenderTarget eliminates staircase aliasing inside EffectComposer on phones & desktop!
    const composerTarget = renderer.capabilities.isWebGL2
      ? new THREE.WebGLRenderTarget(
          Math.max(1, Math.floor(width * activeDpr)),
          Math.max(1, Math.floor(height * activeDpr)),
          {
            type: THREE.HalfFloatType,
            samples: 4,
          }
        )
      : undefined;
    const composer = new EffectComposer(renderer, composerTarget);
    composer.setPixelRatio(activeDpr);
    composer.setSize(width, height);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5))),
      isMobile ? 0.4 : 0.42,
      0.36,
      1.0
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // ==================== 3. ORBIT CONTROLS ====================
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.rotateSpeed = isMobile ? 0.72 : 0.85;
    controls.target.set(0, isPortrait ? 0.45 : 0.72, 0);
    controls.minDistance = isPortrait ? 8.2 : 6.2;
    controls.maxDistance = isPortrait ? 23.5 : 19.5;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.505;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;

    // ==================== 4. CINEMATIC MIDNIGHT CHIAROSCURO LIGHTING ====================
    const hemiLight = new THREE.HemisphereLight(0x4f7fd8, 0x1c1318, 0.4);
    scene.add(hemiLight);

    const moonDirLight = new THREE.DirectionalLight(0x93c5fd, 0.96);
    moonDirLight.position.set(15, 21, -16);
    moonDirLight.target.position.set(0, 0, 0);
    moonDirLight.castShadow = true;
    const shadowRes = 1536;
    moonDirLight.shadow.mapSize.set(shadowRes, shadowRes);
    const sCam = moonDirLight.shadow.camera;
    // Tight shadow frustum around plaza, chalets & tree -> sharper shadows with smaller map!
    sCam.left = -14.5;
    sCam.right = 14.5;
    sCam.top = 14.5;
    sCam.bottom = -14.5;
    sCam.near = 4;
    sCam.far = 52;
    sCam.updateProjectionMatrix();
    moonDirLight.shadow.normalBias = 0.025;
    moonDirLight.shadow.bias = -0.0002;
    moonDirLight.shadow.intensity = 0.72;
    scene.add(moonDirLight, moonDirLight.target);

    // Warm golden plaza front key (lights metallic ornaments & Chiikawa rosy faces without extra PointLight cost!)
    const warmFrontKey = new THREE.DirectionalLight(0xffd494, 0.62);
    warmFrontKey.position.set(-6, 6.5, 11.5);
    scene.add(warmFrontKey);

    // ==================== 5. BUILD PROCEDURAL MAPS, WINTER WORLD, HERO TREE & CHIIKAWA ====================
    const glowSpriteTex = createGlowSpriteTexture();
    const snowDetailTex = createSnowDetailMap();
    const filigreeBumpTex = createOrnamentFiligreeBumpMap();
    setSharedOrnamentBumpMap(filigreeBumpTex);
    setSharedOrnamentGlowTexture(glowSpriteTex);

    const winterWorld = buildAAAWinterWorld(isMobile, glowSpriteTex, snowDetailTex);
    scene.add(winterWorld.group);

    const heroTree = buildAAAHeroChristmasTree(isMobile, glowSpriteTex, snowDetailTex);
    scene.add(heroTree.group);
    heroTreeRef.current = heroTree;

    const chiikawaFriends = buildChiikawaFriends(isMobile, snowDetailTex, requestShadowBake);
    scene.add(chiikawaFriends.group);

    const wishSignboard = buildWishSignboard(glowSpriteTex, snowDetailTex);
    scene.add(wishSignboard.group);

    // Mount ornaments DIRECTLY inside heroTree.group so every brass hook stays 100% locked
    // to its physical pine branch tip even while the tree sways gently in the winter breeze!
    const ornamentsGroup = new THREE.Group();
    heroTree.group.add(ornamentsGroup);
    ornamentsGroupRef.current = ornamentsGroup;

    // Bake static shadow map once everything synchronous is mounted
    requestShadowBake();

    // ==================== 6. ULTRA-FAST FLAT RAYCASTING (HOVER & TAP ORNAMENTS + SIGNBOARD) ====================
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let hoveredWishId: string | null = null;
    let isHoveringSignboard = false;
    let lastHoverCheck = 0;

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
      // Skip hover raycast completely on touch pointers (mobile) & throttle to 30Hz on desktop!
      if (ev.pointerType !== 'mouse' || !interactiveRef.current) {
        if (hoveredWishId !== null || isHoveringSignboard) {
          hoveredWishId = null;
          isHoveringSignboard = false;
          wishSignboard.setHovered(false);
          setHoverInfo(null);
        }
        return;
      }
      const now = performance.now();
      if (now - lastHoverCheck < 32) return;
      lastHoverCheck = now;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const targets = hitTargetsRef.current;
      const hits = targets.length > 0 ? raycaster.intersectObjects(targets, false) : [];
      if (hits.length > 0) {
        const wId = findWishFromObject(hits[0].object);
        const found = wId ? wishLookupRef.current.get(wId) : undefined;
        if (found) {
          if (hoveredWishId !== found.id) {
            // Subtle tactile flick impulse when brushing across a hanging ornament!
            const inst = ornamentMapRef.current.get(found.id);
            if (inst) {
              inst.velZ += (Math.sin(inst.phase * 7) >= 0 ? 1 : -1) * 2.1;
              inst.velX -= 1.05;
              inst.velSpinY += 2.4;
            }
          }
          hoveredWishId = found.id;
          if (isHoveringSignboard) {
            isHoveringSignboard = false;
            wishSignboard.setHovered(false);
          }
          renderer.domElement.style.cursor = 'pointer';
          setHoverInfo({ wish: found, x: ev.clientX, y: ev.clientY });
          return;
        }
      }

      const signHits = raycaster.intersectObject(wishSignboard.hitTarget, false);
      if (signHits.length > 0) {
        hoveredWishId = null;
        isHoveringSignboard = true;
        wishSignboard.setHovered(true);
        renderer.domElement.style.cursor = 'pointer';
        setHoverInfo({ isSignboard: true, x: ev.clientX, y: ev.clientY });
        return;
      }

      if (hoveredWishId !== null || isHoveringSignboard) {
        hoveredWishId = null;
        isHoveringSignboard = false;
        wishSignboard.setHovered(false);
        renderer.domElement.style.cursor = 'grab';
        setHoverInfo(null);
      }
    };

    const handlePointerUp = (ev: PointerEvent) => {
      if (!interactiveRef.current) return;
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 9) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const targets = hitTargetsRef.current;
      const hits = targets.length > 0 ? raycaster.intersectObjects(targets, false) : [];
      if (hits.length > 0) {
        const wId = findWishFromObject(hits[0].object);
        const found = wId ? wishLookupRef.current.get(wId) : undefined;
        if (found) {
          // Crisp physical tap impulse so clicking a bauble or gift makes it realistically swing outward!
          const inst = ornamentMapRef.current.get(found.id);
          if (inst) {
            inst.velZ += 3.2;
            inst.velX -= 1.8;
            inst.velSpinY += 3.8;
          }
          soundEngine.playOrnamentSelectSfx();
          onSelectRef.current(found);
          return;
        }
      }

      const signHits = raycaster.intersectObject(wishSignboard.hitTarget, false);
      if (signHits.length > 0) {
        soundEngine.playOrnamentSelectSfx();
        onClickSignboardRef.current?.();
      }
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    domEl.addEventListener('pointerup', handlePointerUp);

    // ==================== 7. ZERO-ALLOCATION FRAME ANIMATION LOOP ====================
    const clock = new THREE.Clock();
    const _mid = new THREE.Vector3();
    const _p1 = new THREE.Vector3();
    const _p2 = new THREE.Vector3();
    const _arcLift = new THREE.Vector3(0, 2.3, 1.8);
    const _offset = new THREE.Vector3();
    const _spherical = new THREE.Spherical();

    let rafId = 0;
    let isTabVisible = !document.hidden;

    // Track camera spherical motion to drive authentic inertial pendulum swing when rotating screen!
    _offset.copy(camera.position).sub(controls.target);
    _spherical.setFromVector3(_offset);
    let prevCamAzimuth = _spherical.theta;
    let prevCamPolar = _spherical.phi;
    let prevCamVelAz = 0;
    let prevCamVelPol = 0;

    // Lightweight adaptive DPR safety governor for low-end mobile GPUs (keeps flagships locked at 2.0x Retina!)
    let perfSamples = 0;
    let perfAccumMs = 0;
    let hasAdaptedDown = false;

    const animate = () => {
      if (!isTabVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(animate);
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.033);
      const safeDt = Math.max(dt, 0.004);
      const elapsed = clock.getElapsedTime();

      if (isMobile && !hasAdaptedDown && activeDpr > 1.5 && elapsed > 1.5) {
        perfAccumMs += Math.min(rawDt * 1000, 120);
        perfSamples++;
        if (perfSamples >= 45) {
          const avgFrameMs = perfAccumMs / perfSamples;
          if (avgFrameMs > 30) {
            // Gracefully step DPR down to 1.5x only on struggling budget GPUs
            activeDpr = 1.5;
            const cw = container.clientWidth || window.innerWidth;
            const ch = container.clientHeight || window.innerHeight;
            renderer.setPixelRatio(activeDpr);
            composer.setPixelRatio(activeDpr);
            composer.setSize(cw, ch);
          }
          hasAdaptedDown = true;
        }
      }

      winterWorld.update(elapsed);
      heroTree.update(elapsed);
      chiikawaFriends.update(elapsed);
      wishSignboard.update(elapsed);

      if (cameraGoalAzimuthRef.current !== null) {
        controls.autoRotate = false;
        _offset.copy(camera.position).sub(controls.target);
        _spherical.setFromVector3(_offset);
        let diff = cameraGoalAzimuthRef.current - _spherical.theta;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < 0.015) {
          cameraGoalAzimuthRef.current = null;
        } else {
          _spherical.theta += diff * 0.075;
          _offset.setFromSpherical(_spherical);
          camera.position.copy(controls.target).add(_offset);
        }
      } else {
        controls.autoRotate = interactiveRef.current && !selectedIdRef.current;
      }

      controls.update();

      // Measure real camera angular velocity & angular acceleration (from mouse drag, touch swipe, or orbit flick!)
      _offset.copy(camera.position).sub(controls.target);
      _spherical.setFromVector3(_offset);
      let dAz = _spherical.theta - prevCamAzimuth;
      while (dAz > Math.PI) dAz -= Math.PI * 2;
      while (dAz < -Math.PI) dAz += Math.PI * 2;
      const dPol = _spherical.phi - prevCamPolar;

      const rawVelAz = THREE.MathUtils.clamp(dAz / safeDt, -7.5, 7.5);
      const rawVelPol = THREE.MathUtils.clamp(dPol / safeDt, -5.0, 5.0);
      // Subtract gentle steady autoRotate drift (~0.042 rad/s) so ambient rest stays calm, while
      // user dragging/spinning injects crisp, immediately visible inertial swing!
      const autoDrift = controls.autoRotate ? -0.042 : 0;
      const userVelAz = rawVelAz - autoDrift;
      const camAccAz = THREE.MathUtils.clamp((userVelAz - prevCamVelAz) / safeDt, -26, 26);
      const camAccPol = THREE.MathUtils.clamp((rawVelPol - prevCamVelPol) / safeDt, -18, 18);

      prevCamAzimuth = _spherical.theta;
      prevCamPolar = _spherical.phi;
      prevCamVelAz = userVelAz;
      prevCamVelPol = rawVelPol;

      const { dept, q } = filterRef.current;
      const selId = selectedIdRef.current;
      const wishLookup = wishLookupRef.current;

      ornamentMapRef.current.forEach((inst) => {
        const w = wishLookup.get(inst.wishId);
        const matchesDept = dept === 'all' || w?.department === dept;
        const matchesSearch =
          !q ||
          (w?.author_name.toLowerCase().includes(q) ?? false) ||
          (w?.message.toLowerCase().includes(q) ?? false);
        const isMatch = matchesDept && matchesSearch;

        if (inst.flyProgress < 1) {
          inst.flyProgress = Math.min(1, inst.flyProgress + safeDt * 0.92);
          const t = 1 - Math.pow(1 - inst.flyProgress, 3);
          _mid.copy(inst.startPos).lerp(inst.targetPos, 0.5).add(_arcLift);
          _p1.copy(inst.startPos).lerp(_mid, t);
          _p2.copy(_mid).lerp(inst.targetPos, t);
          inst.group.position.copy(_p1.lerp(_p2, t));
          // Inject lively settling swing right as the newly hung gift catches the pine branch!
          if (inst.flyProgress >= 1) {
            inst.velZ += 3.6;
            inst.velX -= 1.9;
            inst.velSpinY += 4.2;
          }
        } else {
          // 100% LOCKED to the physical spruce branch anchor — NEVER floats off the tree!
          inst.group.position.copy(inst.targetPos);
        }

        // ---- 2-DOF DAMPED PENDULUM + TORSIONAL RIBBON PHYSICS (AROUND TOP BRASS HOOK PIVOT) ----
        const k = inst.omega0 * inst.omega0;
        const c = 2 * inst.damping * inst.omega0;
        const mScale = inst.inertiaScale;

        // Subtle continuous winter mountain breeze (pure rotational sway around hook, zero vertical drift)
        const breezeZ = Math.sin(elapsed * 1.4 + inst.phase) * 0.16;
        const breezeX = Math.cos(elapsed * 1.15 + inst.phase * 1.3) * 0.08;

        // Tangential inertial swing from horizontal screen rotation + centrifugal outward lift (-X swings body toward +Z outward!)
        const torqueZ =
          (-camAccAz * 0.42 - userVelAz * 2.15) * mScale + breezeZ;
        const centrifugalX = -Math.min(userVelAz * userVelAz, 16) * 0.24 * mScale;
        const pitchPol = (camAccPol * 0.34 + rawVelPol * 1.65) * Math.cos(inst.azimuth - _spherical.theta) * mScale;
        const torqueX = centrifugalX + pitchPol + breezeX;
        const torqueSpin = (-userVelAz * 1.9 - camAccAz * 0.25) * mScale + Math.sin(elapsed * 0.9 + inst.phase) * 0.12;

        // Semi-implicit Euler pendulum integration
        const accZ = -k * Math.sin(inst.swingZ) - c * inst.velZ + torqueZ;
        const accX = -k * Math.sin(inst.swingX) - c * inst.velX + torqueX;
        const accSpin = -(k * 0.42) * inst.spinY - (c * 0.85) * inst.velSpinY + torqueSpin;

        inst.velZ += accZ * safeDt;
        inst.velX += accX * safeDt;
        inst.velSpinY += accSpin * safeDt;

        inst.swingZ = THREE.MathUtils.clamp(inst.swingZ + inst.velZ * safeDt, -0.68, 0.68);
        inst.swingX = THREE.MathUtils.clamp(inst.swingX + inst.velX * safeDt, -0.64, 0.24);
        inst.spinY = THREE.MathUtils.clamp(inst.spinY + inst.velSpinY * safeDt, -0.85, 0.85);

        // Stationary root aligns the wooden branch twig radially outward from the spruce tree;
        // ONLY swingPivot swings & twists around (0, 0, 0) like a real hanging ornament!
        inst.group.rotation.set(0, -inst.azimuth + Math.PI / 2, 0);
        inst.swingPivot.rotation.order = 'YXZ';
        inst.swingPivot.rotation.y = inst.spinY;
        inst.swingPivot.rotation.x = inst.swingX;
        inst.swingPivot.rotation.z = inst.swingZ;

        const isHovered = hoveredWishId === inst.wishId;
        const isSelected = selId === inst.wishId;
        let goalScale = isMatch ? 1.26 : 0.48;
        if (isSelected) goalScale = 1.6 + Math.sin(elapsed * 5) * 0.06;
        else if (isHovered) goalScale = 1.48;
        else if (q && isMatch) goalScale = 1.5 + Math.sin(elapsed * 4) * 0.07;

        // Subtle breathing candlelit aura around wish keepsakes (brightens softly on hover/select)
        if (inst.auraSprite) {
          const pulse = 0.36 + Math.sin(elapsed * 2.2 + inst.phase) * 0.08;
          const auraAlpha = isMatch
            ? isSelected || isHovered
              ? 0.72
              : pulse
            : 0.08;
          (inst.auraSprite.material as THREE.SpriteMaterial).opacity = auraAlpha;
          const auraSize = isSelected || isHovered ? 1.18 : 0.92 + Math.sin(elapsed * 2.2 + inst.phase) * 0.05;
          inst.auraSprite.scale.set(auraSize, auraSize, 1);
        }

        inst.baseScale += (goalScale - inst.baseScale) * 0.14;
        inst.group.scale.setScalar(inst.baseScale);
      });

      bloomPass.enabled = highQualityRef.current;
      composer.render();
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && rafId === 0) {
        clock.getDelta(); // Discard accumulated background sleep delta
        animate();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const portraitNow = w / Math.max(1, h) < 0.78;
      camera.fov = portraitNow ? 53 : 45;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      controls.target.y = portraitNow ? 0.45 : 0.72;
      controls.minDistance = portraitNow ? 7.8 : 6.2;
      controls.maxDistance = portraitNow ? 22.5 : 19.5;

      const capDpr = w < 768 ? (hasAdaptedDown ? 1.5 : 2.0) : 1.75;
      activeDpr = Math.min(window.devicePixelRatio || 1, capDpr);
      renderer.setPixelRatio(activeDpr);
      renderer.setSize(w, h);
      composer.setPixelRatio(activeDpr);
      composer.setSize(w, h);
      bloomPass.setSize(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerup', handlePointerUp);
      shadowNeedsUpdateRef.current = null;
      heroTreeRef.current = null;
      controls.dispose();
      chiikawaFriends.dispose();
      wishSignboard.dispose();
      composerTarget?.dispose();
      envTexture.dispose();
      glowSpriteTex.dispose();
      snowDetailTex.dispose();
      filigreeBumpTex.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
      ornamentMapRef.current.clear();
      hitTargetsRef.current = [];
    };
  }, []);

  // Sync dynamic wishes into AAA PBR 3D Western baubles & gifts hooked directly onto real spruce branches!
  useEffect(() => {
    const group = ornamentsGroupRef.current;
    const heroTree = heroTreeRef.current;
    if (!group || !heroTree) return;

    const activeIds = new Set(wishes.map((w) => w.id));
    let changed = false;

    ornamentMapRef.current.forEach((inst, id) => {
      if (!activeIds.has(id)) {
        group.remove(inst.group);
        ornamentMapRef.current.delete(id);
        changed = true;
      }
    });

    wishes.forEach((w, idx) => {
      const slot = w.slot_index || idx + 1;
      const anchor = heroTree.getBranchAnchorForSlot(slot, wishes.length);
      const targetPos = anchor.pos.clone();
      const azimuth = anchor.azimuth;
      const existing = ornamentMapRef.current.get(w.id);

      if (existing) {
        existing.targetPos.copy(targetPos);
        existing.azimuth = azimuth;
      } else {
        const theme = COLOR_THEMES[w.color_theme] || COLOR_THEMES.gold;
        const meshGroup = buildAAAOrnamentMesh(w.ornament_type, theme.hex, theme.emissiveHex, true, true);
        meshGroup.userData = { wishId: w.id };

        const swingPivot =
          meshGroup.children.find((c) => c.userData?.isSwingPivot) ?? meshGroup;
        let hitChild: THREE.Object3D | null = null;
        let auraSprite: THREE.Sprite | null = null;
        meshGroup.traverse((c) => {
          if (c.userData?.isHitTarget) hitChild = c;
          if (c.userData?.isWishAura) auraSprite = c as THREE.Sprite;
        });

        const shouldFlyIn = flyingWishId === w.id || Boolean(w.isNew);
        const startPos = shouldFlyIn
          ? new THREE.Vector3(0, -1.5, 6.8)
          : targetPos.clone();

        meshGroup.position.copy(startPos);
        meshGroup.rotation.set(0, -azimuth + Math.PI / 2, 0);
        group.add(meshGroup);
        changed = true;

        const phase = (slot * 1.37) % (Math.PI * 2);
        const phys = getOrnamentPhysicsParams(w.ornament_type, phase);

        ornamentMapRef.current.set(w.id, {
          wishId: w.id,
          group: meshGroup,
          swingPivot,
          auraSprite,
          hitMesh: hitChild,
          targetPos,
          startPos,
          flyProgress: shouldFlyIn ? 0 : 1,
          phase,
          azimuth,
          baseScale: shouldFlyIn ? 0.2 : 1.26,
          swingX: 0,
          swingZ: 0,
          spinY: 0,
          velX: 0,
          velZ: 0,
          velSpinY: 0,
          omega0: phys.omega0,
          damping: phys.damping,
          inertiaScale: phys.inertiaScale,
        });

        if (flyingWishId === w.id) {
          cameraGoalAzimuthRef.current = Math.atan2(targetPos.x, targetPos.z);
        }
      }
    });

    // Rebuild flat hit-collider array (13 spheres instead of 140 recursive child meshes!)
    const hits: THREE.Object3D[] = [];
    ornamentMapRef.current.forEach((inst) => {
      if (inst.hitMesh) hits.push(inst.hitMesh);
    });
    hitTargetsRef.current = hits;

    if (changed) {
      shadowNeedsUpdateRef.current?.();
    }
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
          className="fixed pointer-events-none z-30 px-3.5 py-2 rounded-2xl liquid-glass-dock text-xs text-slate-100 transition-opacity duration-150 hidden sm:block"
          style={{
            left: Math.min(hoverInfo.x + 14, window.innerWidth - 245),
            top: Math.max(hoverInfo.y - 48, 14),
          }}
        >
          {hoverInfo.isSignboard ? (
            <>
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: '#FBBF24',
                    boxShadow: '0 0 8px #FBBF24',
                  }}
                />
                <span className="font-semibold text-amber-100">Để lại lời nhắn ở đây:</span>
              </div>
              <div className="text-[11px] text-slate-300/90 mt-0.5 pl-4">
                Chạm bảng gỗ để viết điều ước lên cây thông 5SS
              </div>
            </>
          ) : hoverInfo.wish ? (
            <>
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
            </>
          ) : null}
        </div>
      )}
    </div>
  );
};
