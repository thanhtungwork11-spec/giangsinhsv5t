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
 * Generates high-resolution sRGB albedo, subtle warm emissive glow map, and scalar bump map
 * for the rustic Nordic Christmas wooden signboard reading "Để lại lời nhắn ở đây:".
 * Follows threejs-textures color-space rules: SRGBColorSpace for color/emissive, NoColorSpace for bump.
 */
function createSignboardTextures(): {
  albedoMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const W = 1024;
  const H = 640;

  // ==================== 1. ALBEDO (WARM CEDAR PLANKS + CARVED CHRISTMAS SIGN) ====================
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = W;
  colorCanvas.height = H;
  const ctx = colorCanvas.getContext('2d')!;

  // Base rich roasted-cedar wood gradient
  const woodGrad = ctx.createLinearGradient(0, 0, 0, H);
  woodGrad.addColorStop(0, '#6b3a1e');
  woodGrad.addColorStop(0.5, '#592e16');
  woodGrad.addColorStop(1, '#3f1e0e');
  ctx.fillStyle = woodGrad;
  ctx.fillRect(0, 0, W, H);

  // Horizontal handcrafted timber planks (4 planks with subtle tonal variety & bevel seams)
  const plankCount = 4;
  const plankH = H / plankCount;
  const plankTones = ['#6d3b1f', '#5e3118', '#68361b', '#522913'];

  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let p = 0; p < plankCount; p++) {
    const py = p * plankH;
    ctx.fillStyle = plankTones[p];
    ctx.fillRect(0, py, W, plankH);

    // Organic flowing woodgrain fibers across each plank
    for (let g = 0; g < 68; g++) {
      const gy = py + rand() * plankH;
      const amp = 2 + rand() * 5.5;
      const freq = 0.004 + rand() * 0.007;
      const phase = rand() * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= W; x += 24) {
        ctx.lineTo(x, gy + Math.sin(x * freq + phase) * amp);
      }
      ctx.strokeStyle =
        rand() > 0.45
          ? `rgba(34, 15, 6, ${(0.12 + rand() * 0.16).toFixed(2)})`
          : `rgba(156, 98, 52, ${(0.08 + rand() * 0.12).toFixed(2)})`;
      ctx.lineWidth = 1 + rand() * 2.4;
      ctx.stroke();
    }

    // Subtle dark recessed plank seam groove + warm upper highlight bevel
    if (p > 0) {
      ctx.fillStyle = 'rgba(20, 8, 3, 0.72)';
      ctx.fillRect(0, py - 3, W, 6);
      ctx.fillStyle = 'rgba(218, 156, 94, 0.18)';
      ctx.fillRect(0, py + 3, W, 2);
    }
  }

  // Warm soft vignette around outer edges for cozy hearth depth
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.22, W * 0.5, H * 0.5, W * 0.68);
  vig.addColorStop(0, 'rgba(255, 220, 150, 0.08)');
  vig.addColorStop(0.7, 'rgba(36, 14, 4, 0.18)');
  vig.addColorStop(1, 'rgba(18, 7, 2, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Hand-painted golden-champagne decorative Christmas inner border
  const pad = 38;
  ctx.strokeStyle = 'rgba(246, 206, 126, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, 22);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(254, 243, 199, 0.34)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.roundRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2, 14);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rustic wrought-iron corner bolt heads
  const bolts = [
    [66, 66],
    [W - 66, 66],
    [66, H - 66],
    [W - 66, H - 66],
  ];
  bolts.forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#1f2937';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx - 3, by - 3, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
  });

  // Helper to draw twinkling 4-point Christmas star flourishes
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

  drawStar4(142, 152, 14, '#fde68a');
  drawStar4(W - 142, 152, 14, '#fde68a');
  drawStar4(108, H - 140, 10, '#bae6fd');
  drawStar4(W - 108, H - 140, 10, '#fde68a');

  // Top festive ribbon subtitle (clear of hanging eaves fairy bulbs!)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 28px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillStyle = '#fcd34d';
  ctx.shadowColor = 'rgba(18, 6, 2, 0.85)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillText('★  5SS UET • GIÁNG SINH 2026  ★', W / 2, 152);

  // Soft ornamental divider line
  const divGrad = ctx.createLinearGradient(190, 0, W - 190, 0);
  divGrad.addColorStop(0, 'rgba(253, 224, 71, 0)');
  divGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.78)');
  divGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(190, 190, W - 380, 3);

  // MAIN CARVED CHRISTMAS CALLIGRAPHY: "Để lại lời nhắn ở đây:"
  ctx.shadowColor = 'rgba(16, 5, 1, 0.92)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#fffbeb';
  ctx.font = '700 84px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('Để lại lời nhắn', W / 2, 286);

  // Second line in luminous festive champagne-gold
  ctx.fillStyle = '#fde68a';
  ctx.font = 'italic 700 94px Georgia, "Cormorant Garamond", serif';
  ctx.fillText('ở đây:', W / 2, 392);

  // Cozy hand-painted Christmas note pill at bottom
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = 'rgba(153, 27, 27, 0.9)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - 265, 470, 530, 74, 37);
  ctx.fill();
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
  ctx.stroke();

  ctx.fillStyle = '#fffdf7';
  ctx.font = '700 32px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('✦  Chạm để treo điều ước  ✦', W / 2, 508);

  // Light snowy frost dusting along the very top timber edge
  const frostGrad = ctx.createLinearGradient(0, 0, 0, 56);
  frostGrad.addColorStop(0, 'rgba(241, 248, 255, 0.55)');
  frostGrad.addColorStop(0.55, 'rgba(224, 242, 254, 0.16)');
  frostGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
  ctx.fillStyle = frostGrad;
  ctx.fillRect(0, 0, W, 56);

  // ==================== 2. EMISSIVE MAP (GENTLE WARM CANDLELIT LETTERING GLOW) ====================
  const emCanvas = document.createElement('canvas');
  emCanvas.width = W;
  emCanvas.height = H;
  const ectx = emCanvas.getContext('2d')!;
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, W, H);

  ectx.textAlign = 'center';
  ectx.textBaseline = 'middle';
  ectx.fillStyle = '#f59e0b';
  ectx.font = '700 28px "Be Vietnam Pro", system-ui, sans-serif';
  ectx.fillText('★  5SS UET • GIÁNG SINH 2026  ★', W / 2, 152);

  ectx.fillStyle = '#fff5d6';
  ectx.font = '700 84px "Be Vietnam Pro", system-ui, sans-serif';
  ectx.fillText('Để lại lời nhắn', W / 2, 286);

  ectx.fillStyle = '#fde047';
  ectx.font = 'italic 700 94px Georgia, "Cormorant Garamond", serif';
  ectx.fillText('ở đây:', W / 2, 392);

  ectx.fillStyle = '#fef3c7';
  ectx.font = '700 32px "Be Vietnam Pro", system-ui, sans-serif';
  ectx.fillText('✦  Chạm để treo điều ước  ✦', W / 2, 508);

  // ==================== 3. SCALAR BUMP MAP (WOODGRAIN + PLANK GROOVES, NoColorSpace) ====================
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 320;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 320);

  for (let i = 0; i < 160; i++) {
    const y = rand() * 320;
    bctx.strokeStyle = rand() > 0.5 ? '#a4a4a4' : '#585858';
    bctx.lineWidth = 1 + rand() * 2;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.bezierCurveTo(170, y + (rand() - 0.5) * 10, 340, y + (rand() - 0.5) * 10, 512, y);
    bctx.stroke();
  }
  for (let p = 1; p < plankCount; p++) {
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, (p * 320) / plankCount - 2, 512, 4);
  }

  const albedoMap = new THREE.CanvasTexture(colorCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 8;
  albedoMap.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;
  emissiveMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  // Scalar bump data remains NoColorSpace!
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.needsUpdate = true;

  return { albedoMap, emissiveMap, bumpMap };
}

/**
 * Builds a handcrafted AAA Nordic Wooden Christmas Signboard placed harmoniously
 * next to the Hero Christmas Tree & Chiikawa, complete with:
 * - Twin cedar timber posts planted in a sculpted snow mound
 * - Rustic beveled signboard reading "Để lại lời nhắn ở đây:" with gentle midnight glow
 * - Pitched snow-laden wooden roof eaves with glistening crystal icicles
 * - Lush 3D evergreen pine & crimson holly corner swag + red velvet bow + golden baubles
 * - Warm fairy-light string along the eaves & a softly swaying hanging brass lantern
 * - Clickable invisible raycast target that opens the Wish Letter Composer!
 */
export function buildWishSignboard(
  glowSpriteTex: THREE.Texture,
  snowDetailTex: THREE.Texture
): WishSignboardController {
  const group = new THREE.Group();
  const { albedoMap, emissiveMap, bumpMap } = createSignboardTextures();

  // ==================== SHARED PBR MATERIALS ====================
  const cedarPostMat = new THREE.MeshStandardMaterial({
    color: 0x5c3119,
    roughness: 0.84,
    metalness: 0.04,
    bumpMap,
    bumpScale: 0.025,
  });

  const darkTimberMat = new THREE.MeshStandardMaterial({
    color: 0x381b0c,
    roughness: 0.86,
    metalness: 0.05,
    bumpMap,
    bumpScale: 0.02,
  });

  const signFaceMat = new THREE.MeshStandardMaterial({
    map: albedoMap,
    emissive: new THREE.Color(0xfff0c8),
    emissiveMap,
    emissiveIntensity: 0.62,
    roughness: 0.72,
    metalness: 0.04,
    bumpMap,
    bumpScale: 0.014,
  });

  const snowMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef6ff,
    roughness: 0.76,
    metalness: 0.02,
    sheen: 0.45,
    sheenColor: new THREE.Color(0xe0f2fe),
    sheenRoughness: 0.55,
    bumpMap: snowDetailTex,
    bumpScale: 0.028,
  });

  const pineMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.76,
    metalness: 0.04,
  });

  const darkPineMat = new THREE.MeshStandardMaterial({
    color: 0x14532d,
    roughness: 0.8,
    metalness: 0.04,
  });

  const crimsonVelvetMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.52,
    metalness: 0.06,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xfecdd3),
    sheenRoughness: 0.35,
  });

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    metalness: 0.88,
    clearcoat: 0.7,
  });

  const wroughtIronMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.8,
  });

  const icicleMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    roughness: 0.08,
    metalness: 0.14,
    transparent: true,
    opacity: 0.84,
    clearcoat: 1.0,
  });

  const warmLanternGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(1.55, 0.96, 0.34),
    emissiveIntensity: 1.35,
    roughness: 0.18,
  });

  const fairyBulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.15, 1.52, 0.62),
  });

  // ==================== 1. SCULPTED SNOW BASE DRIFT ====================
  const snowMoundL = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), snowMat);
  snowMoundL.scale.set(1.25, 0.34, 1.05);
  snowMoundL.position.set(-0.66, 0.06, 0.02);
  snowMoundL.receiveShadow = true;

  const snowMoundR = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 12), snowMat);
  snowMoundR.scale.set(1.3, 0.36, 1.08);
  snowMoundR.position.set(0.66, 0.06, 0.02);
  snowMoundR.receiveShadow = true;

  const snowBridge = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), snowMat);
  snowBridge.scale.set(2.1, 0.24, 0.85);
  snowBridge.position.set(0, 0.04, 0.05);
  snowBridge.receiveShadow = true;

  group.add(snowMoundL, snowMoundR, snowBridge);

  // ==================== 2. TWIN CHAMFERED CEDAR TIMBER POSTS ====================
  const postGeom = new THREE.CylinderGeometry(0.068, 0.084, 1.88, 10);
  const postL = new THREE.Mesh(postGeom, cedarPostMat);
  postL.position.set(-0.68, 0.94, 0);
  postL.castShadow = true;
  postL.receiveShadow = true;

  const postR = new THREE.Mesh(postGeom, cedarPostMat);
  postR.position.set(0.68, 0.94, 0);
  postR.castShadow = true;
  postR.receiveShadow = true;

  // Decorative carved timber base collars & top finial caps
  const collarGeom = new THREE.CylinderGeometry(0.092, 0.104, 0.14, 10);
  const collarL = new THREE.Mesh(collarGeom, darkTimberMat);
  collarL.position.set(-0.68, 0.16, 0);
  const collarR = new THREE.Mesh(collarGeom, darkTimberMat);
  collarR.position.set(0.68, 0.16, 0);

  // Horizontal lower timber brace connecting the two posts
  const lowerBrace = new THREE.Mesh(
    new RoundedBoxGeometry(1.48, 0.085, 0.09, 2, 0.015),
    darkTimberMat
  );
  lowerBrace.position.set(0, 0.56, 0);
  lowerBrace.castShadow = true;

  group.add(postL, postR, collarL, collarR, lowerBrace);

  // ==================== 3. MAIN WOODEN SIGNBOARD FRAME & CALLIGRAPHY FACE ====================
  const boardW = 1.66;
  const boardH = 1.04;
  const boardCenterY = 1.24;

  // Outer carved dark-timber frame box
  const frameBack = new THREE.Mesh(
    new RoundedBoxGeometry(boardW + 0.14, boardH + 0.14, 0.11, 3, 0.025),
    darkTimberMat
  );
  frameBack.position.set(0, boardCenterY, 0);
  frameBack.castShadow = true;
  frameBack.receiveShadow = true;
  group.add(frameBack);

  // Front painted wooden sign panel ("Để lại lời nhắn ở đây:")
  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), signFaceMat);
  frontFace.position.set(0, boardCenterY, 0.058);
  frontFace.receiveShadow = true;
  group.add(frontFace);

  // Back face also shows the carved board so spinning 360° behind the tree still looks finished!
  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), signFaceMat);
  backFace.position.set(0, boardCenterY, -0.058);
  backFace.rotation.y = Math.PI;
  group.add(backFace);

  // ==================== 4. PITCHED NORDIC TIMBER ROOF + THICK SNOW CAP + ICICLES ====================
  const roofY = boardCenterY + boardH / 2 + 0.1;
  const roofSpanW = boardW + 0.42;
  const roofDepth = 0.58;

  const roofShape = new THREE.Shape();
  roofShape.moveTo(-roofDepth / 2, 0);
  roofShape.lineTo(0, 0.28);
  roofShape.lineTo(roofDepth / 2, 0);
  roofShape.lineTo(roofDepth / 2 - 0.06, -0.05);
  roofShape.lineTo(0, 0.19);
  roofShape.lineTo(-roofDepth / 2 + 0.06, -0.05);
  roofShape.closePath();

  const timberRoofGeom = new THREE.ExtrudeGeometry(roofShape, {
    depth: roofSpanW,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  timberRoofGeom.rotateY(Math.PI / 2);
  timberRoofGeom.translate(-roofSpanW / 2, roofY, 0);
  timberRoofGeom.computeVertexNormals();

  const timberRoof = new THREE.Mesh(timberRoofGeom, darkTimberMat);
  timberRoof.castShadow = true;
  timberRoof.receiveShadow = true;
  group.add(timberRoof);

  // Sculpted fluffy snow blanket draped over the pitched roof
  const snowRoofShape = new THREE.Shape();
  snowRoofShape.moveTo(-roofDepth / 2 - 0.04, 0.02);
  snowRoofShape.lineTo(0, 0.34);
  snowRoofShape.lineTo(roofDepth / 2 + 0.04, 0.02);
  snowRoofShape.lineTo(roofDepth / 2 - 0.01, -0.02);
  snowRoofShape.lineTo(0, 0.26);
  snowRoofShape.lineTo(-roofDepth / 2 + 0.01, -0.02);
  snowRoofShape.closePath();

  const snowRoofGeom = new THREE.ExtrudeGeometry(snowRoofShape, {
    depth: roofSpanW + 0.08,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  snowRoofGeom.rotateY(Math.PI / 2);
  snowRoofGeom.translate(-(roofSpanW + 0.08) / 2, roofY + 0.015, 0);
  snowRoofGeom.computeVertexNormals();

  const snowRoof = new THREE.Mesh(snowRoofGeom, snowMat);
  snowRoof.castShadow = true;
  snowRoof.receiveShadow = true;
  group.add(snowRoof);

  // Glistening crystal icicles dangling along the front eaves
  const icicleCount = 9;
  for (let i = 0; i < icicleCount; i++) {
    const t = i / (icicleCount - 1);
    const ix = -roofSpanW * 0.44 + t * roofSpanW * 0.88;
    const len = 0.08 + ((i * 29) % 5) * 0.022;
    const ic = new THREE.Mesh(new THREE.ConeGeometry(0.015, len, 6), icicleMat);
    ic.rotation.x = Math.PI;
    ic.position.set(ix, roofY - len * 0.45, roofDepth / 2 - 0.02);
    group.add(ic);
  }

  // ==================== 5. CHRISTMAS PINE GARLAND, CRIMSON BOW, HOLLY BERRIES & FAIRY LIGHTS ====================
  // Lush pine bough wreath swag mounted proudly on the front-left snowy roof fascia!
  const garlandGroup = new THREE.Group();
  garlandGroup.position.set(-roofSpanW * 0.34, roofY + 0.04, roofDepth / 2 + 0.045);

  for (let s = 0; s < 7; s++) {
    const angle = -0.35 + s * 0.24;
    const sprig = new THREE.Mesh(
      new THREE.ConeGeometry(0.058, 0.28, 6),
      s % 2 === 0 ? pineMat : darkPineMat
    );
    sprig.position.set(Math.cos(angle) * 0.14 - 0.06, Math.sin(angle) * 0.1 - 0.04, 0);
    sprig.rotation.z = angle - Math.PI / 2;
    garlandGroup.add(sprig);
  }

  // Crimson velvet holiday bow + glossy holly berries + miniature golden bauble
  const bowLoopL = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.026, 8, 16), crimsonVelvetMat);
  bowLoopL.scale.set(1.2, 0.85, 0.65);
  bowLoopL.position.set(-0.08, 0.02, 0.045);
  bowLoopL.rotation.z = 0.28;

  const bowLoopR = bowLoopL.clone();
  bowLoopR.position.set(0.08, 0.02, 0.045);
  bowLoopR.rotation.z = -0.28;

  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), crimsonVelvetMat);
  bowKnot.position.set(0, 0.015, 0.056);

  const goldBauble = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), goldMat);
  goldBauble.position.set(0.12, -0.095, 0.04);

  const rubyBauble = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 14), crimsonVelvetMat);
  rubyBauble.position.set(-0.1, -0.105, 0.04);

  garlandGroup.add(bowLoopL, bowLoopR, bowKnot, goldBauble, rubyBauble);
  group.add(garlandGroup);

  // Small matching evergreen holly sprig on bottom-right corner
  const bottomSprig = new THREE.Group();
  bottomSprig.position.set(boardW / 2 - 0.1, boardCenterY - boardH / 2 + 0.02, 0.085);
  for (let k = 0; k < 4; k++) {
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.04, 0.18, 6),
      k % 2 === 0 ? pineMat : darkPineMat
    );
    const a = 2.2 + k * 0.42;
    leaf.position.set(Math.cos(a) * 0.07, Math.sin(a) * 0.06, 0);
    leaf.rotation.z = a - Math.PI / 2;
    bottomSprig.add(leaf);
  }
  const berryOffsets = [
    [0, 0, 0.03],
    [0.036, 0.02, 0.03],
    [-0.025, 0.032, 0.03],
  ];
  berryOffsets.forEach(([bx, by, bz]) => {
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), crimsonVelvetMat);
    berry.position.set(bx, by, bz);
    bottomSprig.add(berry);
  });
  group.add(bottomSprig);

  // Draped festive fairy-light wire + warm glowing bulbs along the front eaves
  const wirePts: THREE.Vector3[] = [];
  const bulbCount = 9;
  const fairyBulbs = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.026, 8, 8),
    fairyBulbMat,
    bulbCount
  );
  const bDummy = new THREE.Object3D();

  for (let i = 0; i <= 16; i++) {
    const f = i / 16;
    const wx = -roofSpanW * 0.45 + f * roofSpanW * 0.9;
    const sag = Math.sin(f * Math.PI * 2) * 0.045;
    wirePts.push(new THREE.Vector3(wx, roofY - 0.04 - Math.abs(sag), roofDepth / 2 + 0.015));
  }
  const fairyWire = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 20, 0.007, 5, false),
    wroughtIronMat
  );
  group.add(fairyWire);

  for (let b = 0; b < bulbCount; b++) {
    const f = (b + 0.5) / bulbCount;
    const bx = -roofSpanW * 0.43 + f * roofSpanW * 0.86;
    const sag = Math.abs(Math.sin(f * Math.PI * 2)) * 0.045;
    bDummy.position.set(bx, roofY - 0.068 - sag, roofDepth / 2 + 0.02);
    bDummy.updateMatrix();
    fairyBulbs.setMatrixAt(b, bDummy.matrix);
  }
  fairyBulbs.instanceMatrix.needsUpdate = true;
  group.add(fairyBulbs);

  // ==================== 6. SWAYING WROUGHT-IRON HANGING CHRISTMAS LANTERN ====================
  const bracketCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(roofSpanW / 2 - 0.1, roofY - 0.02, 0.02),
    new THREE.Vector3(roofSpanW / 2 + 0.14, roofY + 0.05, 0.02),
    new THREE.Vector3(roofSpanW / 2 + 0.24, roofY - 0.03, 0.02),
  ]);
  const bracketMesh = new THREE.Mesh(
    new THREE.TubeGeometry(bracketCurve, 12, 0.016, 6, false),
    wroughtIronMat
  );
  group.add(bracketMesh);

  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(roofSpanW / 2 + 0.24, roofY - 0.04, 0.02);

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 6), wroughtIronMat);
  chain.position.y = -0.065;
  const lanternRoof = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.09, 6), wroughtIronMat);
  lanternRoof.position.y = -0.15;
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.06, 0.16, 6),
    warmLanternGlassMat
  );
  lanternGlass.position.y = -0.26;
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.055, 0.05, 6), wroughtIronMat);
  lanternBase.position.y = -0.355;

  const lanternHaloMat = new THREE.SpriteMaterial({
    map: glowSpriteTex,
    color: 0xffc966,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lanternHalo = new THREE.Sprite(lanternHaloMat);
  lanternHalo.scale.set(1.25, 1.25, 1);
  lanternHalo.position.y = -0.26;

  lanternPivot.add(chain, lanternRoof, lanternGlass, lanternBase, lanternHalo);
  group.add(lanternPivot);

  // ==================== 7. INVISIBLE RAYCAST HIT COLLIDER (THREEJS-INTERACTION BEST PRACTICE) ====================
  const hitTarget = new THREE.Mesh(
    new THREE.BoxGeometry(boardW + 0.26, boardH + 0.26, 0.42),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitTarget.position.set(0, boardCenterY, 0);
  hitTarget.userData = { isSignboard: true };
  group.add(hitTarget);

  // ==================== HARMONIOUS PLACEMENT NEXT TO THE HERO CHRISTMAS TREE ====================
  // Delicately scaled (0.84) & nestled beside the front-right edge of the tree plaza so it frames
  // Chiikawa cleanly, leaves the Snowman & Usagi completely unobstructed to the right, and fits
  // inside BOTH Desktop (1200x900) AND Mobile portrait (390x844) viewports!
  const signX = 3.22;
  const signZ = 2.68;
  const groundY = getWinterTerrainHeightAt(signX, signZ);
  group.scale.setScalar(0.84);
  group.position.set(signX, groundY, signZ);
  group.rotation.y = -0.32;

  let hovered = false;
  let hoverBlend = 0;

  const setHovered = (isHover: boolean) => {
    hovered = isHover;
  };

  const update = (elapsed: number) => {
    // Gentle Arctic winter breeze swaying the hanging brass lantern
    lanternPivot.rotation.z = Math.sin(elapsed * 1.45) * 0.075;
    lanternPivot.rotation.x = Math.cos(elapsed * 1.1) * 0.035;

    // Smooth hover lantern & calligraphy glow elevation
    const targetHover = hovered ? 1 : 0;
    hoverBlend += (targetHover - hoverBlend) * 0.14;

    const flicker = 0.54 + Math.sin(elapsed * 4.2) * 0.05;
    lanternHaloMat.opacity = flicker + hoverBlend * 0.28;
    const haloScale = 1.24 + hoverBlend * 0.34;
    lanternHalo.scale.set(haloScale, haloScale, 1);

    signFaceMat.emissiveIntensity = 0.62 + hoverBlend * 0.38;
  };

  const dispose = () => {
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
