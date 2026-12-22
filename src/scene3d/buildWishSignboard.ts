import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getWinterTerrainHeightAt } from './buildWinterWorld';

export interface WishSignboardController {
  group: THREE.Group;
  hitTarget: THREE.Mesh;
  setHovered: (hovered: boolean) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

/**
 * Draws the warm handcrafted cedar plaque with authentic Vietnamese Christmas calligraphy
 * ("Dancing Script" + "Playfair Display") reading "Để lại lời nhắn ở đây:".
 * Automatically re-paints once Google Fonts finish loading so Vietnamese diacritics stay crisp!
 */
function paintSignboardCanvases(
  colorCanvas: HTMLCanvasElement,
  emCanvas: HTMLCanvasElement,
  bumpCanvas: HTMLCanvasElement
): void {
  const W = colorCanvas.width;
  const H = colorCanvas.height;
  const ctx = colorCanvas.getContext('2d')!;
  const ectx = emCanvas.getContext('2d')!;
  const bctx = bumpCanvas.getContext('2d')!;

  // ==================== 1. WARM HAND-RUBBED CEDAR PLANKS ALBEDO ====================
  const woodGrad = ctx.createLinearGradient(0, 0, 0, H);
  woodGrad.addColorStop(0, '#6a391e');
  woodGrad.addColorStop(0.5, '#552b14');
  woodGrad.addColorStop(1, '#3b1c0c');
  ctx.fillStyle = woodGrad;
  ctx.fillRect(0, 0, W, H);

  const plankCount = 3;
  const plankH = H / plankCount;
  const plankTones = ['#6b3a1f', '#592e17', '#4e2712'];

  let seed = 8841;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    ctx.fillStyle = plankTones[p];
    ctx.fillRect(0, py, W, plankH);

    for (let g = 0; g < 55; g++) {
      const gy = py + rand() * plankH;
      const amp = 2 + rand() * 5;
      const freq = 0.004 + rand() * 0.006;
      const phase = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= W; x += 28) {
        ctx.lineTo(x, gy + Math.sin(x * freq + phase) * amp);
      }
      ctx.strokeStyle =
        rand() > 0.45
          ? `rgba(28, 12, 4, ${(0.12 + rand() * 0.15).toFixed(2)})`
          : `rgba(164, 102, 54, ${(0.08 + rand() * 0.12).toFixed(2)})`;
      ctx.lineWidth = 1 + rand() * 2.2;
      ctx.stroke();
    }

    if (p > 0) {
      ctx.fillStyle = 'rgba(18, 7, 2, 0.72)';
      ctx.fillRect(0, py - 3, W, 6);
      ctx.fillStyle = 'rgba(224, 166, 102, 0.2)';
      ctx.fillRect(0, py + 3, W, 2);
    }
  }

  // Cozy warm hearth vignette
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.2, W * 0.5, H * 0.5, W * 0.65);
  vig.addColorStop(0, 'rgba(255, 224, 160, 0.09)');
  vig.addColorStop(0.72, 'rgba(30, 11, 3, 0.2)');
  vig.addColorStop(1, 'rgba(14, 5, 1, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Delicate double golden filigree border
  const pad = 34;
  ctx.strokeStyle = 'rgba(248, 212, 134, 0.78)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(254, 243, 199, 0.34)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.roundRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2, 20);
  ctx.stroke();
  ctx.setLineDash([]);

  // Corner 4-point twinkling star accents
  const drawStar4 = (cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };
  drawStar4(86, 86, 13, '#fde68a');
  drawStar4(W - 86, 86, 13, '#fde68a');
  drawStar4(86, H - 86, 11, '#bae6fd');
  drawStar4(W - 86, H - 86, 11, '#fde68a');

  // ==================== VIETNAMESE CHRISTMAS CALLIGRAPHY ("Để lại lời nhắn ở đây:") ====================
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Soft dark walnut shadow for hand-carved relief
  ctx.shadowColor = 'rgba(14, 4, 1, 0.94)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;

  // Main flowing calligraphic Vietnamese line 1
  ctx.fillStyle = '#fffdf4';
  ctx.font = '700 116px "Dancing Script", "Playfair Display", Georgia, serif';
  ctx.fillText('Để lại lời nhắn', W / 2, 204);

  // Flowing calligraphic Vietnamese line 2 in luminous warm gold
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 124px "Dancing Script", "Playfair Display", Georgia, serif';
  ctx.fillText('ở đây:', W / 2, 342);

  // Clean subtle flourish footer ("✦ 5SS UET • Chạm để viết thư ✦")
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  const lineGrad = ctx.createLinearGradient(210, 0, W - 210, 0);
  lineGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
  lineGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.72)');
  lineGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(210, 424, W - 420, 2.5);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'italic 600 34px "Playfair Display", "Cormorant Garamond", Georgia, serif';
  ctx.fillText('✦  Chạm bảng để treo điều ước  ✦', W / 2, 478);

  // Light frost dusting along the top timber rim
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const frostGrad = ctx.createLinearGradient(0, 0, 0, 48);
  frostGrad.addColorStop(0, 'rgba(241, 248, 255, 0.5)');
  frostGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = frostGrad;
  ctx.fillRect(0, 0, W, 48);

  // ==================== 2. EMISSIVE MAP (GENTLE WARM CANDLELIT GLOW) ====================
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, W, H);
  ectx.textAlign = 'center';
  ectx.textBaseline = 'middle';

  ectx.fillStyle = '#fff5d6';
  ectx.font = '700 116px "Dancing Script", "Playfair Display", Georgia, serif';
  ectx.fillText('Để lại lời nhắn', W / 2, 204);

  ectx.fillStyle = '#fde047';
  ectx.font = '700 124px "Dancing Script", "Playfair Display", Georgia, serif';
  ectx.fillText('ở đây:', W / 2, 342);

  ectx.fillStyle = '#fcd34d';
  ectx.font = 'italic 600 34px "Playfair Display", "Cormorant Garamond", Georgia, serif';
  ectx.fillText('✦  Chạm bảng để treo điều ước  ✦', W / 2, 478);

  // ==================== 3. SCALAR BUMP MAP (WOODGRAIN + PLANK SEAMS, NoColorSpace) ====================
  const bW = bumpCanvas.width;
  const bH = bumpCanvas.height;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, bW, bH);

  for (let i = 0; i < 140; i++) {
    const y = rand() * bH;
    bctx.strokeStyle = rand() > 0.5 ? '#a2a2a2' : '#585858';
    bctx.lineWidth = 1 + rand() * 2;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(bW * 0.33, y + (rand() - 0.5) * 9, bW * 0.66, y + (rand() - 0.5) * 9, bW, y);
    bctx.stroke();
  }
  for (let p = 1; p < plankCount; p++) {
    bctx.fillStyle = '#1a1a1a';
    bctx.fillRect(0, (p * bH) / plankCount - 2, bW, 4);
  }
}

/**
 * Builds a sleek, compact, ultra-charming Single-Post Nordic Christmas Hanging Signpost
 * nestled harmoniously beside the Hero Christmas Tree & Chiikawa:
 * - Slender single carved cedar timber post planted in a petite snow mound with a snowy finial cap
 * - Curved wrought-iron scroll bracket holding a gently swaying wooden hanging plaque ("Để lại lời nhắn ở đây:")
 * - Petite snow-dusted arched trim cap with delicate icicles, warm fairy-light bulbs & crimson felt bow + holly
 * - Small warm glowing brass lantern hanging from the scroll tip
 * - Clickable raycast target opening the "Treo Điều Ước" Christmas Letter modal!
 */
export function buildWishSignboard(
  glowSpriteTex: THREE.Texture,
  snowDetailTex: THREE.Texture
): WishSignboardController {
  const group = new THREE.Group();

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 1024;
  colorCanvas.height = 580;
  const emCanvas = document.createElement('canvas');
  emCanvas.width = 1024;
  emCanvas.height = 580;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 290;

  paintSignboardCanvases(colorCanvas, emCanvas, bumpCanvas);

  const albedoMap = new THREE.CanvasTexture(colorCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;
  albedoMap.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;
  emissiveMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;

  // Ensure crisp Dancing Script + Playfair Display Vietnamese calligraphy re-paints once Google Font loads!
  let disposed = false;
  if (typeof document !== 'undefined' && document.fonts) {
    Promise.all([
      document.fonts.load('700 116px "Dancing Script"').catch(() => null),
      document.fonts.load('italic 600 34px "Playfair Display"').catch(() => null),
      document.fonts.ready,
    ]).then(() => {
      if (disposed) return;
      paintSignboardCanvases(colorCanvas, emCanvas, bumpCanvas);
      albedoMap.needsUpdate = true;
      emissiveMap.needsUpdate = true;
    });
  }

  // ==================== SHARED HANDCRAFTED PBR MATERIALS ====================
  const cedarPostMat = new THREE.MeshStandardMaterial({
    color: 0x5c3119,
    roughness: 0.84,
    metalness: 0.04,
    bumpMap,
    bumpScale: 0.024,
  });

  const darkTimberMat = new THREE.MeshStandardMaterial({
    color: 0x381b0c,
    roughness: 0.86,
    metalness: 0.04,
    bumpMap,
    bumpScale: 0.02,
  });

  const signFaceMat = new THREE.MeshStandardMaterial({
    map: albedoMap,
    emissive: new THREE.Color(0xfff0c8),
    emissiveMap,
    emissiveIntensity: 0.68,
    roughness: 0.72,
    metalness: 0.03,
    bumpMap,
    bumpScale: 0.012,
  });

  const snowMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    roughness: 0.78,
    metalness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xe0f2fe),
    sheenRoughness: 0.55,
    bumpMap: snowDetailTex,
    bumpScale: 0.026,
  });

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.78,
    metalness: 0.02,
  });

  const crimsonFeltMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.68,
    metalness: 0.02,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.45,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    roughness: 0.28,
    metalness: 0.84,
  });

  const wroughtIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.76,
  });

  const icicleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.12,
    transparent: true,
    opacity: 0.84,
    clearcoat: 1.0,
  });

  const warmLanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(1.55, 0.96, 0.34),
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  const fairyBulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.1, 1.5, 0.62),
  });

  // ==================== 1. PETITE SNOW MOUND & SINGLE CARVED CEDAR POST ====================
  const postX = -0.62;

  const snowMound = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), snowMat);
  snowMound.scale.set(1.28, 0.34, 1.15);
  snowMound.position.set(postX, 0.05, 0.02);
  snowMound.receiveShadow = true;
  group.add(snowMound);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.074, 1.72, 12), cedarPostMat);
  post.position.set(postX, 0.86, 0);
  post.castShadow = true;
  post.receiveShadow = true;

  const postCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 0.13, 12), darkTimberMat);
  postCollar.position.set(postX, 0.14, 0);

  // Carved wood finial cap with cute round snow puff perched on top of the post!
  const finialCap = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.068, 0.09, 12), darkTimberMat);
  finialCap.position.set(postX, 1.75, 0);
  const finialSnow = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), snowMat);
  finialSnow.scale.set(1.08, 0.62, 1.08);
  finialSnow.position.set(postX, 1.81, 0);

  group.add(post, postCollar, finialCap, finialSnow);

  // ==================== 2. HORIZONTAL TIMBER CROSS-ARM & WROUGHT-IRON SCROLL BRACKET ====================
  const armY = 1.58;
  const boardCenterX = 0.08;
  const boardW = 1.18;
  const boardH = 0.68;

  const crossArm = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.075, 0.082, 2, 0.015),
    darkTimberMat
  );
  crossArm.position.set(0.06, armY, 0);
  crossArm.castShadow = true;
  group.add(crossArm);

  // Sculpted snow pillow resting neatly along the slender top cross-arm!
  const armSnow = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.068, 0.115, 3, 0.03),
    snowMat
  );
  armSnow.position.set(0.06, armY + 0.058, 0);
  armSnow.castShadow = true;
  group.add(armSnow);

  // Decorative curved wrought-iron corner scroll supporting the arm cleanly
  const scrollCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(postX + 0.05, armY - 0.38, 0),
    new THREE.Vector3(postX + 0.14, armY - 0.16, 0),
    new THREE.Vector3(postX + 0.34, armY - 0.04, 0),
  ]);
  const scrollBrace = new THREE.Mesh(
    new THREE.TubeGeometry(scrollCurve, 12, 0.013, 6, false),
    wroughtIronMat
  );
  group.add(scrollBrace);

  // Tiny crystal icicles glistening beneath the snow-dusted cross-arm
  for (let i = 0; i < 6; i++) {
    const ix = -0.44 + i * 0.21;
    const len = 0.055 + ((i * 23) % 4) * 0.018;
    const ic = new THREE.Mesh(new THREE.ConeGeometry(0.012, len, 6), icicleMat);
    ic.rotation.x = Math.PI;
    ic.position.set(ix, armY - 0.035 - len * 0.45, 0.048);
    group.add(ic);
  }

  // Petite fairy-light bulbs sparkling gently along the top cross-arm
  const bulbCount = 7;
  const fairyBulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.021, 8, 8),
    fairyBulbMat,
    bulbCount
  );
  const bDummy = new THREE.Object3D();
  for (let b = 0; b < bulbCount; b++) {
    const f = b / (bulbCount - 1);
    const bx = -0.5 + f * 1.12;
    const sag = Math.sin(f * Math.PI) * 0.025;
    bDummy.position.set(bx, armY - 0.052 - sag, 0.054);
    bDummy.updateMatrix();
    fairyBulbs.setMatrixAt(b, bDummy.matrix);
  }
  fairyBulbs.instanceMatrix.needsUpdate = true;
  group.add(fairyBulbs);

  // ==================== 3. GENTLY SWAYING HANGING WOODEN PLAQUE ("Để lại lời nhắn ở đây:") ====================
  const plaquePivot = new THREE.Group();
  plaquePivot.position.set(boardCenterX, armY - 0.03, 0);

  // Two twin wrought-iron hanging rings suspending the wooden board from the cross-arm!
  for (const rx of [-0.36, 0.36]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 14), wroughtIronMat);
    ring.position.set(rx, -0.05, 0);
    ring.rotation.y = Math.PI / 2;
    plaquePivot.add(ring);
  }

  const plaqueDropY = -0.46;

  // Compact beveled dark-walnut plaque frame
  const frameBack = new THREE.Mesh(
    new RoundedBoxGeometry(boardW + 0.1, boardH + 0.1, 0.085, 3, 0.024),
    darkTimberMat
  );
  frameBack.position.set(0, plaqueDropY, 0);
  frameBack.castShadow = true;
  frameBack.receiveShadow = true;
  plaquePivot.add(frameBack);

  // Front & back calligraphy sign faces
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), signFaceMat);
  frontFace.position.set(0, plaqueDropY, 0.045);
  frontFace.receiveShadow = true;
  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), signFaceMat);
  backFace.position.set(0, plaqueDropY, -0.045);
  backFace.rotation.y = Math.PI;
  plaquePivot.add(frontFace, backFace);

  // Cute festive pine sprig + crimson felt bow + tiny gold bauble perched on upper-left plaque corner!
  const cornerSwag = new THREE.Group();
  cornerSwag.position.set(-boardW / 2 + 0.08, plaqueDropY + boardH / 2 + 0.01, 0.062);
  for (let s = 0; s < 5; s++) {
    const ang = -0.4 + s * 0.32;
    const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.18, 6), pineMat);
    sprig.position.set(Math.cos(ang) * 0.085 - 0.03, Math.sin(ang) * 0.06 - 0.02, 0);
    sprig.rotation.z = ang - Math.PI / 2;
    cornerSwag.add(sprig);
  }
  const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.018, 8, 14), crimsonFeltMat);
  bowL.scale.set(1.2, 0.82, 0.68);
  bowL.position.set(-0.055, 0.015, 0.03);
  bowL.rotation.z = 0.28;
  const bowR = bowL.clone();
  bowR.position.x = 0.055;
  bowR.rotation.z = -0.28;
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), crimsonFeltMat);
  bowCenter.position.set(0, 0.012, 0.042);
  const miniGold = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), goldMat);
  miniGold.position.set(0.075, -0.065, 0.03);
  cornerSwag.add(bowL, bowR, bowCenter, miniGold);
  plaquePivot.add(cornerSwag);

  // Invisible raycast hit collider hugging the hanging plaque
  const hitTarget = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.24, boardH + 0.24, 0.38),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitTarget.position.set(0, plaqueDropY, 0);
  hitTarget.userData = { isSignboard: true };
  plaquePivot.add(hitTarget);

  group.add(plaquePivot);

  // ==================== 4. SWAYING MINI BRASS CHRISTMAS LANTERN AT OUTER ARM TIP ====================
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(0.76, armY - 0.03, 0);

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.11, 6), wroughtIronMat);
  chain.position.y = -0.055;
  const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.075, 6), wroughtIronMat);
  lRoof.position.y = -0.13;
  const lGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.05, 0.14, 6),
    warmLanternGlassMat
  );
  lGlass.position.y = -0.22;
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.048, 0.042, 6), wroughtIronMat);
  lBase.position.y = -0.3;

  const lanternHaloMat = new THREE.SpriteMaterial({
    map: glowSpriteTex,
    color: 0xffc966,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lanternHalo = new THREE.Sprite(lanternHaloMat);
  lanternHalo.scale.set(1.08, 1.08, 1);
  lanternHalo.position.y = -0.22;

  lanternPivot.add(chain, lRoof, lGlass, lBase, lanternHalo);
  group.add(lanternPivot);

  // ==================== COMPACT HARMONIOUS PLACEMENT BESIDE THE TREE & CHIIKAWA ====================
  const signX = 3.35;
  const signZ = 2.75;
  const groundY = getWinterTerrainHeightAt(signX, signZ);
  group.scale.setScalar(0.92);
  group.position.set(signX, groundY, signZ);
  group.rotation.y = -0.32;

  let hovered = false;
  let hoverBlend = 0;

  const setHovered = (isHover: boolean) => {
    hovered = isHover;
  };

  const update = (elapsed: number) => {
    // Gentle winter breeze swaying BOTH the hanging wooden plaque & the brass lantern!
    plaquePivot.rotation.x = Math.sin(elapsed * 1.15) * 0.042;
    plaquePivot.rotation.z = Math.cos(elapsed * 0.85) * 0.016;
    lanternPivot.rotation.z = Math.sin(elapsed * 1.55 + 0.8) * 0.085;
    lanternPivot.rotation.x = Math.cos(elapsed * 1.2) * 0.04;

    const targetHover = hovered ? 1 : 0;
    hoverBlend += (targetHover - hoverBlend) * 0.14;

    const flicker = 0.52 + Math.sin(elapsed * 4.2) * 0.05;
    lanternHaloMat.opacity = flicker + hoverBlend * 0.3;
    const haloScale = 1.06 + hoverBlend * 0.3;
    lanternHalo.scale.set(haloScale, haloScale, 1);

    signFaceMat.emissiveIntensity = 0.68 + hoverBlend * 0.42;
  };

  const dispose = () => {
    disposed = true;
    albedoMap.dispose();
    emissiveMap.dispose();
    bumpMap.dispose();
    group.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => m?.dispose());
      }
    });
    lanternHaloMat.dispose();
  };

  return { group, hitTarget, setHovered, update, dispose };
}
