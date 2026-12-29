import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { WardrobeState } from "@/lib/cognitara/wardrobe";

export type Tara3DMood = "sad" | "focused" | "happy";

export type Tara3DController = {
  root: THREE.Group;
  isExternalGlb: boolean;
  setMood: (mood: Tara3DMood) => void;
  setWardrobe: (state: WardrobeState) => { mapped3DCount: number; custom2DCount: number };
  triggerGreet: () => void;
  setManualYawOffset: (radians: number) => void;
  update: (dt: number, elapsed: number, lookX: number, lookY: number, reducedMotion: boolean) => void;
  dispose: () => void;
};

/**
 * Optional external rigged GLB/GLTF model URL configured via environment variable.
 * Intentionally empty by default so we never invent a missing file path.
 */
export const EXTERNAL_TARA_MODEL_URL: string =
  (import.meta.env["VITE_TARA_MODEL_URL"] as string | undefined)?.trim() ?? "";

function createToonGradientTexture(): THREE.DataTexture {
  // Crisp 3-step anime cel-shading gradient
  const colors = new Uint8Array([
    105, 110, 122, 255,
    185, 190, 200, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createAnimeFaceTexture(mood: Tara3DMood): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Warm fair anime skin base
  ctx.fillStyle = "#f4d7c1";
  ctx.fillRect(0, 0, size, size);

  // Soft cheek & nose blush shading
  const cheekGrad = ctx.createRadialGradient(170, 292, 6, 170, 292, 54);
  cheekGrad.addColorStop(0, mood === "happy" ? "rgba(244,114,182,0.22)" : "rgba(220,150,130,0.12)");
  cheekGrad.addColorStop(1, "rgba(244,114,182,0)");
  ctx.fillStyle = cheekGrad;
  ctx.fillRect(100, 220, 140, 140);

  const cheekGradR = ctx.createRadialGradient(342, 292, 6, 342, 292, 54);
  cheekGradR.addColorStop(0, mood === "happy" ? "rgba(244,114,182,0.22)" : "rgba(220,150,130,0.12)");
  cheekGradR.addColorStop(1, "rgba(244,114,182,0)");
  ctx.fillStyle = cheekGradR;
  ctx.fillRect(272, 220, 140, 140);

  const drawEye = (cx: number, isLeft: boolean) => {
    const cy = 248;
    const w = 52;
    const h = 34;

    // Eye white (sclera)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - w, cy + 4);
    ctx.quadraticCurveTo(cx, cy - h - 10, cx + w, cy + 2);
    ctx.quadraticCurveTo(cx, cy + h - 4, cx - w, cy + 4);
    ctx.closePath();
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.clip();

    // Subtle upper eye shadow
    ctx.fillStyle = "rgba(15,23,42,0.16)";
    ctx.fillRect(cx - w, cy - h, w * 2, 18);

    // Iris (deep charcoal-slate with subtle mood emerald/violet tint)
    const irisGrad = ctx.createLinearGradient(cx, cy - 22, cx, cy + 24);
    if (mood === "happy") {
      irisGrad.addColorStop(0, "#101726");
      irisGrad.addColorStop(0.58, "#1f3246");
      irisGrad.addColorStop(1, "#34d399");
    } else if (mood === "sad") {
      irisGrad.addColorStop(0, "#0f172a");
      irisGrad.addColorStop(0.65, "#263244");
      irisGrad.addColorStop(1, "#64748b");
    } else {
      irisGrad.addColorStop(0, "#0d1220");
      irisGrad.addColorStop(0.6, "#1e293b");
      irisGrad.addColorStop(1, "#2dd4bf");
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 22, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Pupil
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 10, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#060913";
    ctx.fill();

    // Sharp anime specular catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy - 8, 6.5, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 10, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Upper thick crisp anime lash line
    ctx.strokeStyle = "#0f1420";
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    const tiltOuter = isLeft ? -8 : 2;
    const tiltInner = isLeft ? 2 : -8;
    ctx.moveTo(cx - w - 3, cy + 4 + tiltOuter * 0.4);
    ctx.quadraticCurveTo(cx, cy - h - 10, cx + w + 3, cy + 4 + tiltInner * 0.4);
    ctx.stroke();

    // Subtle lower lash arc
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "rgba(15,20,32,0.55)";
    ctx.beginPath();
    ctx.moveTo(cx - w + 12, cy + 18);
    ctx.quadraticCurveTo(cx, cy + h - 8, cx + w - 12, cy + 18);
    ctx.stroke();

    // Eyebrows (Sasuke-like sharp angled brows!)
    ctx.strokeStyle = "#111622";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    if (mood === "sad") {
      if (isLeft) {
        ctx.moveTo(cx - 46, cy - 36);
        ctx.quadraticCurveTo(cx, cy - 42, cx + 44, cy - 52);
      } else {
        ctx.moveTo(cx - 44, cy - 52);
        ctx.quadraticCurveTo(cx, cy - 42, cx + 46, cy - 36);
      }
    } else if (mood === "happy") {
      ctx.moveTo(cx - 44, cy - 48);
      ctx.quadraticCurveTo(cx, cy - 58, cx + 44, cy - 48);
    } else {
      // Focused sharp shinobi brow
      if (isLeft) {
        ctx.moveTo(cx - 48, cy - 46);
        ctx.lineTo(cx + 46, cy - 36);
      } else {
        ctx.moveTo(cx - 46, cy - 36);
        ctx.lineTo(cx + 48, cy - 46);
      }
    }
    ctx.stroke();
  };

  drawEye(178, true);
  drawEye(334, false);

  // Subtle nose bridge line & shade
  ctx.fillStyle = "rgba(182,126,98,0.45)";
  ctx.beginPath();
  ctx.moveTo(256, 252);
  ctx.lineTo(251, 314);
  ctx.lineTo(260, 314);
  ctx.closePath();
  ctx.fill();

  // Mouth
  ctx.strokeStyle = "#5c342b";
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (mood === "happy") {
    ctx.moveTo(222, 356);
    ctx.quadraticCurveTo(256, 376, 290, 354);
  } else if (mood === "sad") {
    ctx.moveTo(228, 368);
    ctx.quadraticCurveTo(256, 352, 284, 368);
  } else {
    // Cool composed slight smirk
    ctx.moveTo(226, 360);
    ctx.quadraticCurveTo(258, 364, 288, 355);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function addOutline(
  mesh: THREE.Mesh,
  outlineMat: THREE.MeshBasicMaterial,
  thickness = 1.045,
) {
  const hull = new THREE.Mesh(mesh.geometry, outlineMat);
  hull.scale.setScalar(thickness);
  hull.renderOrder = -1;
  mesh.add(hull);
}

/**
 * Gentle continuous katana curvature (sori) in local katana space.
 * Local +Y runs toward the handle pommel, local -Y runs toward the scabbard tip.
 * The curve bends subtly toward -X so the convex sharp cutting edge faces +X.
 */
function katanaSoriX(localY: number): number {
  if (localY <= 0) {
    const t = Math.min(1, -localY / 0.9);
    return -0.052 * t * t;
  }
  const t = Math.min(1, localY / 0.3);
  return -0.016 * t * t;
}

/**
 * Builds a curved oval shaft geometry (used for the scabbard and handle core)
 * following katanaSoriX so all sword components share an exact continuous curve.
 */
function createCurvedOvalShaftGeometry(
  yTop: number,
  yBottom: number,
  rxTop: number,
  rzTop: number,
  rxBottom: number,
  rzBottom: number,
  lengthSegs = 20,
  radialSegs = 14,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    const y = yTop + (yBottom - yTop) * t;
    const cx = katanaSoriX(y);
    const rx = rxTop + (rxBottom - rxTop) * t;
    const rz = rzTop + (rzBottom - rzTop) * t;
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      positions.push(cx + Math.cos(theta) * rx, y, Math.sin(theta) * rz);
      uvs.push(u, t);
    }
  }

  const ringStride = radialSegs + 1;
  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * ringStride + j;
      const b = a + ringStride;
      const c = b + 1;
      const d = a + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Top cap
  const topCenterIdx = positions.length / 3;
  positions.push(katanaSoriX(yTop), yTop, 0);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(topCenterIdx, j + 1, j);
  }

  // Bottom cap
  const botCenterIdx = positions.length / 3;
  const botRingStart = lengthSegs * ringStride;
  positions.push(katanaSoriX(yBottom), yBottom, 0);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < radialSegs; j++) {
    indices.push(botCenterIdx, botRingStart + j, botRingStart + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a curved single-edged katana blade (shinogi-zukuri cross-section)
 * with a flat spine (-X), beveled shinogi ridge, razor cutting edge (+X),
 * and tapered kissaki tip.
 */
function createKatanaBladeGeometry(
  yTop: number,
  yBottom: number,
  lengthSegs = 22,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const ringCount = 6; // Closed cross-section with 6 profile vertices

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    const y = yTop + (yBottom - yTop) * t;
    const cx = katanaSoriX(y);

    // Classic kissaki point taper along the final 14% of the blade
    const tipT = t > 0.86 ? (t - 0.86) / 0.14 : 0;
    const widthScale = (1 - t * 0.24) * Math.max(0.06, 1 - tipT * tipT * 0.94);
    const thickScale = (1 - t * 0.35) * Math.max(0.15, 1 - tipT * 0.85);

    const xSpine = cx - 0.02 * widthScale;
    const xRidge = cx - 0.005 * widthScale;
    const xEdge = cx + 0.024 * widthScale;
    const zSpine = 0.0046 * thickScale;
    const zRidge = 0.0072 * thickScale;
    const zEdge = 0.00055 * thickScale;

    // Ordered counter-clockwise looking down from +Y
    const ring: Array<[number, number]> = [
      [xSpine, -zSpine],
      [xRidge, -zRidge],
      [xEdge, -zEdge],
      [xEdge, zEdge],
      [xRidge, zRidge],
      [xSpine, zSpine],
    ];
    for (let j = 0; j < ringCount; j++) {
      const [px, pz] = ring[j]!;
      positions.push(px, y, pz);
      uvs.push(j / ringCount, t);
    }
  }

  for (let i = 0; i < lengthSegs; i++) {
    const rowA = i * ringCount;
    const rowB = (i + 1) * ringCount;
    for (let j = 0; j < ringCount; j++) {
      const next = (j + 1) % ringCount;
      const a = rowA + j;
      const b = rowB + j;
      const c = rowB + next;
      const d = rowA + next;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Tip cap
  const tipCenterIdx = positions.length / 3;
  positions.push(katanaSoriX(yBottom), yBottom - 0.004, 0);
  uvs.push(0.5, 1);
  const lastRow = lengthSegs * ringCount;
  for (let j = 0; j < ringCount; j++) {
    indices.push(tipCenterIdx, lastRow + j, lastRow + ((j + 1) % ringCount));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Gleaming thin cutting-edge strip aligned along the outer convex +X edge
 * of the katana blade to give an unmistakable anime-style polished edge.
 */
function createKatanaEdgeStripGeometry(
  yTop: number,
  yBottom: number,
  lengthSegs = 22,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const ringCount = 4;

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    const y = yTop + (yBottom - yTop) * t;
    const cx = katanaSoriX(y);
    const tipT = t > 0.86 ? (t - 0.86) / 0.14 : 0;
    const widthScale = (1 - t * 0.24) * Math.max(0.06, 1 - tipT * tipT * 0.94);
    const thickScale = (1 - t * 0.35) * Math.max(0.15, 1 - tipT * 0.85);

    const xInner = cx + 0.0155 * widthScale;
    const xOuter = cx + 0.0248 * widthScale;
    const zInner = 0.003 * thickScale;
    const zOuter = 0.0007 * thickScale;

    const ring: Array<[number, number]> = [
      [xInner, -zInner],
      [xOuter, -zOuter],
      [xOuter, zOuter],
      [xInner, zInner],
    ];
    for (let j = 0; j < ringCount; j++) {
      const [px, pz] = ring[j]!;
      positions.push(px, y, pz);
      uvs.push(j / ringCount, t);
    }
  }

  for (let i = 0; i < lengthSegs; i++) {
    const rowA = i * ringCount;
    const rowB = (i + 1) * ringCount;
    for (let j = 0; j < ringCount; j++) {
      const next = (j + 1) % ringCount;
      indices.push(rowA + j, rowA + next, rowB + j);
      indices.push(rowB + j, rowA + next, rowB + next);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Loads an optional external rigged GLB/GLTF model when VITE_TARA_MODEL_URL is configured.
 * Normalizes scale & grounding so the full character stands centered in the floating frame.
 */
export async function loadExternalTaraModel(
  modelUrl: string,
): Promise<Tara3DController> {
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(modelUrl);
  const root = new THREE.Group();
  const model = gltf.scene;
  root.add(model);

  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxAxis = Math.max(size.y, size.x, size.z) || 1;
  const targetHeight = 2.05;
  const scale = targetHeight / maxAxis;
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

  const mixer = gltf.animations.length ? new THREE.AnimationMixer(model) : null;
  if (mixer && gltf.animations[0]) {
    const idleClip =
      gltf.animations.find((c) => /idle|breath|stand/i.test(c.name)) ?? gltf.animations[0];
    if (idleClip) mixer.clipAction(idleClip).play();
  }

  let greetTimer = 0;
  let manualYaw = 0;
  let currentYaw = 0;

  return {
    root,
    isExternalGlb: true,
    setMood: () => {},
    setWardrobe: (state) => ({
      mapped3DCount: 0,
      custom2DCount: state.customItems.length,
    }),
    triggerGreet: () => {
      greetTimer = 0.7;
    },
    setManualYawOffset: (rad) => {
      manualYaw = rad;
    },
    update: (dt, elapsed, lookX, _lookY, reducedMotion) => {
      if (mixer) mixer.update(dt);
      const bob = reducedMotion ? 0 : Math.sin(elapsed * 2.1) * 0.02;
      root.position.y = bob;
      const greetTilt = greetTimer > 0 ? Math.sin(greetTimer * Math.PI * 2) * 0.08 : 0;
      if (greetTimer > 0) greetTimer = Math.max(0, greetTimer - dt);
      const targetYaw = manualYaw + (reducedMotion ? 0 : lookX * 0.16);
      currentYaw += (targetYaw - currentYaw) * Math.min(1, dt * 6);
      root.rotation.y = currentYaw;
      root.rotation.x = greetTilt;
    },
    dispose: () => {
      if (mixer) mixer.stopAllAction();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
    },
  };
}

/**
 * Built-in genuine full-body, articulated, cel-shaded 3D anime figurine inspired by
 * Sasuke Uchiha's iconic dark spiky hairstyle, high-collar shinobi top, braided waist rope,
 * forearm bracers, and boots — accented with COGNITARA's emerald energy aesthetic.
 */
export function buildTara3DCharacter(initialMood: Tara3DMood = "focused"): Tara3DController {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const gradientMap = track(createToonGradientTexture());
  const outlineMat = track(
    new THREE.MeshBasicMaterial({ color: 0x0b0f18, side: THREE.BackSide }),
  );

  const skinMat = track(new THREE.MeshToonMaterial({ color: 0xf4d7c1, gradientMap }));
  const hairMat = track(new THREE.MeshToonMaterial({ color: 0x151a2a, gradientMap }));
  const hairHighlightMat = track(new THREE.MeshToonMaterial({ color: 0x24304d, gradientMap }));
  const tunicMat = track(new THREE.MeshToonMaterial({ color: 0x1b2436, gradientMap }));
  const shirtInnerMat = track(new THREE.MeshToonMaterial({ color: 0xe6edf5, gradientMap }));
  const sashMat = track(new THREE.MeshToonMaterial({ color: 0x524b8a, gradientMap }));
  const sashTrimMat = track(new THREE.MeshToonMaterial({ color: 0x3b336b, gradientMap }));
  const bracerMat = track(new THREE.MeshToonMaterial({ color: 0x141824, gradientMap }));
  const pantsMat = track(new THREE.MeshToonMaterial({ color: 0x1a1e2b, gradientMap }));
  const bootMat = track(new THREE.MeshToonMaterial({ color: 0x121723, gradientMap }));
  const accentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.75,
      roughness: 0.35,
      metalness: 0.25,
    }),
  );

  let currentMood: Tara3DMood = initialMood;
  const faceTextures: Partial<Record<Tara3DMood, THREE.CanvasTexture>> = {};
  const getFaceTex = (m: Tara3DMood) => {
    if (!faceTextures[m]) faceTextures[m] = track(createAnimeFaceTexture(m));
    return faceTextures[m]!;
  };
  const faceMat = track(
    new THREE.MeshToonMaterial({
      map: getFaceTex(initialMood),
      gradientMap,
    }),
  );

  const root = new THREE.Group();
  root.name = "tara_3d_root";

  // Subtle floating emerald energy pedestal ring underneath boots
  const ringGeo = track(new THREE.TorusGeometry(0.46, 0.018, 12, 48));
  const ringMesh = new THREE.Mesh(ringGeo, accentMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.03;
  root.add(ringMesh);

  const innerDiscGeo = track(new THREE.CircleGeometry(0.43, 36));
  const innerDiscMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  );
  const innerDisc = new THREE.Mesh(innerDiscGeo, innerDiscMat);
  innerDisc.rotation.x = -Math.PI / 2;
  innerDisc.position.y = 0.025;
  root.add(innerDisc);

  // Body container (handles subtle idle bob/breathing)
  const body = new THREE.Group();
  root.add(body);

  // PELVIS (y = 0.86)
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.86;
  body.add(pelvis);

  const hipMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.155, 0.145, 0.18, 14)), pantsMat);
  hipMesh.position.y = 0.04;
  addOutline(hipMesh, outlineMat, 1.05);
  pelvis.add(hipMesh);

  // Iconic dark waistcloth flaps (front & back shinobi drape)
  const flapGeo = track(new THREE.BoxGeometry(0.28, 0.34, 0.035));
  const frontFlap = new THREE.Mesh(flapGeo, sashTrimMat);
  frontFlap.position.set(0, -0.14, 0.145);
  frontFlap.rotation.x = -0.12;
  addOutline(frontFlap, outlineMat, 1.05);
  pelvis.add(frontFlap);

  const backFlap = new THREE.Mesh(flapGeo, sashTrimMat);
  backFlap.position.set(0, -0.16, -0.145);
  backFlap.rotation.x = 0.14;
  addOutline(backFlap, outlineMat, 1.05);
  pelvis.add(backFlap);

  // Braided purple-indigo rope belt (Sasuke figurine signature!)
  const obiMesh = new THREE.Mesh(track(new THREE.TorusGeometry(0.165, 0.048, 12, 24)), sashMat);
  obiMesh.rotation.x = Math.PI / 2;
  obiMesh.position.y = 0.13;
  addOutline(obiMesh, outlineMat, 1.06);
  pelvis.add(obiMesh);

  // Back rope knot
  const knotL = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.032, 10, 16)), sashMat);
  knotL.position.set(-0.07, 0.14, -0.2);
  knotL.rotation.set(0.2, 0.3, 0.5);
  addOutline(knotL, outlineMat, 1.08);
  pelvis.add(knotL);

  const knotR = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.032, 10, 16)), sashMat);
  knotR.position.set(0.07, 0.14, -0.2);
  knotR.rotation.set(0.2, -0.3, -0.5);
  addOutline(knotR, outlineMat, 1.08);
  pelvis.add(knotR);

  // TORSO / CHEST
  const torso = new THREE.Group();
  torso.position.y = 0.14;
  pelvis.add(torso);

  const chestMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.195, 0.138, 0.44, 16)), tunicMat);
  chestMesh.position.y = 0.24;
  chestMesh.scale.set(1.06, 1, 0.78);
  addOutline(chestMesh, outlineMat, 1.045);
  torso.add(chestMesh);

  // Clean V-neck inner shirt contrast panel (open-collar anime look)
  const vPanel = new THREE.Mesh(track(new THREE.ConeGeometry(0.088, 0.24, 4)), shirtInnerMat);
  vPanel.rotation.x = Math.PI;
  vPanel.rotation.y = Math.PI / 4;
  vPanel.scale.set(1.0, 1, 0.32);
  vPanel.position.set(0, 0.36, 0.145);
  torso.add(vPanel);

  // High flared shinobi collar wrapping around neck
  const collarGeo = track(new THREE.CylinderGeometry(0.142, 0.125, 0.14, 14, 1, true, 0.45, Math.PI * 2 - 0.9));
  const collarMat = track(
    new THREE.MeshToonMaterial({ color: 0x1b2436, gradientMap, side: THREE.DoubleSide }),
  );
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.rotation.y = Math.PI;
  collar.position.set(0, 0.47, 0);
  torso.add(collar);

  // Subtle glowing emerald collar trim line
  const collarRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.14, 0.011, 8, 28, Math.PI * 1.45)),
    accentMat,
  );
  collarRim.rotation.x = Math.PI / 2;
  collarRim.rotation.z = Math.PI * 0.78;
  collarRim.position.set(0, 0.535, 0);
  torso.add(collarRim);

  // NECK
  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.056, 0.068, 0.14, 12)), skinMat);
  neck.position.set(0, 0.5, 0.01);
  addOutline(neck, outlineMat, 1.07);
  torso.add(neck);

  // HEAD GROUP (pivots naturally at top of neck!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.57, 0.01);
  torso.add(headGroup);

  // Sculpted anime head with subtle jawline taper
  const headGeo = track(new THREE.SphereGeometry(0.215, 24, 24));
  const posAttr = headGeo.attributes["position"] as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    let nx = x * 0.94;
    let ny = y * 1.03;
    let nz = z * 0.94;
    // Gently taper lower face into sleek anime chin
    if (y < -0.02) {
      const t = Math.min(1, (-y - 0.02) / 0.2);
      nx *= 1 - t * 0.28;
      nz *= 1 - t * 0.14;
      ny -= t * 0.035;
    }
    posAttr.setXYZ(i, nx, ny, nz);
  }
  headGeo.computeVertexNormals();

  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.y = 0.19;
  addOutline(headMesh, outlineMat, 1.04);
  headGroup.add(headMesh);

  // Expressive anime face overlay curved cleanly over front of head
  const faceGeo = track(
    new THREE.SphereGeometry(0.217, 22, 20, Math.PI * 0.22, Math.PI * 0.56, Math.PI * 0.28, Math.PI * 0.5),
  );
  const facePos = faceGeo.attributes["position"] as THREE.BufferAttribute;
  for (let i = 0; i < facePos.count; i++) {
    const x = facePos.getX(i);
    const y = facePos.getY(i);
    const z = facePos.getZ(i);
    let nx = x * 0.945;
    let ny = y * 1.03;
    let nz = z * 0.95;
    if (y < -0.02) {
      const t = Math.min(1, (-y - 0.02) / 0.2);
      nx *= 1 - t * 0.28;
      nz *= 1 - t * 0.14;
      ny -= t * 0.035;
    }
    facePos.setXYZ(i, nx, ny, nz);
  }
  faceGeo.computeVertexNormals();
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  // SphereGeometry center of phi=[0.22π, 0.78π] sits at -Z; rotate π around Y so
  // the anime face points straight forward (+Z) with canvas left/right unmirrored.
  faceMesh.rotation.y = Math.PI;
  faceMesh.position.set(0, 0.19, 0.002);
  headGroup.add(faceMesh);

  // REAL 3D BLINKING EYELIDS (aligned cleanly over the eyes on +Z face)
  const eyelidGeo = track(new THREE.SphereGeometry(0.048, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55));
  const leftEyelid = new THREE.Mesh(eyelidGeo, skinMat);
  leftEyelid.position.set(-0.068, 0.192, 0.196);
  leftEyelid.scale.set(1.25, 0.04, 0.48);
  leftEyelid.visible = false;
  headGroup.add(leftEyelid);

  const rightEyelid = new THREE.Mesh(eyelidGeo, skinMat);
  rightEyelid.position.set(0.068, 0.192, 0.196);
  rightEyelid.scale.set(1.25, 0.04, 0.48);
  rightEyelid.visible = false;
  headGroup.add(rightEyelid);

  // REAL 3D FACIAL FEATURES

  // === 3D Eyes (with whites, irises, pupils, and highlights) ===
  const eyeScleraRadius = 0.03;
  const eyeIrisRadius = 0.011;
  const eyePupilRadius = 0.0045;
  const eyeHighlightSize = 0.006;

  // Left eye components
  const leftEyeWhite = new THREE.Mesh(
    new THREE.SphereGeometry(eyeScleraRadius, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
  );
  leftEyeWhite.position.set(-0.062, 0.19, 0.20);
  headGroup.add(leftEyeWhite);

  const leftIris = new THREE.Mesh(
    new THREE.SphereGeometry(eyeIrisRadius, 12, 12),
    new THREE.MeshToonMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide })
  );
  leftIris.position.set(-0.062, 0.19, 0.20);
  headGroup.add(leftIris);

  const leftPupil = new THREE.Mesh(
    new THREE.SphereGeometry(eyePupilRadius, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x060913 })
  );
  leftPupil.position.set(-0.062, 0.19, 0.20);
  headGroup.add(leftPupil);

  const leftHighlight = new THREE.Mesh(
    new THREE.OctahedronGeometry(eyeHighlightSize, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  leftHighlight.position.set(-0.056, 0.185, 0.21);
  headGroup.add(leftHighlight);

  // Right eye components (symmetrical)
  const rightEyeWhite = new THREE.Mesh(
    new THREE.SphereGeometry(eyeScleraRadius, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
  );
  rightEyeWhite.position.set(0.062, 0.19, 0.20);
  headGroup.add(rightEyeWhite);

  const rightIris = new THREE.Mesh(
    new THREE.SphereGeometry(eyeIrisRadius, 12, 12),
    new THREE.MeshToonMaterial({ color: 0x2dd4bf, side: THREE.DoubleSide })
  );
  rightIris.position.set(0.062, 0.19, 0.20);
  headGroup.add(rightIris);

  const rightPupil = new THREE.Mesh(
    new THREE.SphereGeometry(eyePupilRadius, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x060913 })
  );
  rightPupil.position.set(0.062, 0.19, 0.20);
  headGroup.add(rightPupil);

  const rightHighlight = new THREE.Mesh(
    new THREE.OctahedronGeometry(eyeHighlightSize, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  rightHighlight.position.set(0.056, 0.185, 0.21);
  headGroup.add(rightHighlight);

  // === 3D Black Eyebrows (matching hairstyle) ===
  const browHeight = 0.025;
  const browLength = 0.09;
  const browThickness = 0.008;

  // Left eyebrow - sharp angled shape matching the focused brow style
  const leftBrowGeo = new THREE.BoxGeometry(browLength, browHeight, browThickness);
  const leftBrow = new THREE.Mesh(
    leftBrowGeo,
    new THREE.MeshToonMaterial({ color: 0x111622, side: THREE.DoubleSide })
  );
  leftBrow.position.set(-0.055, 0.25, 0.20);
  leftBrow.rotation.z = 0.32; // swept-back angle matching hair
  headGroup.add(leftBrow);

  // Right eyebrow - symmetrical
  const rightBrowGeo = new THREE.BoxGeometry(browLength, browHeight, browThickness);
  const rightBrow = new THREE.Mesh(
    rightBrowGeo,
    new THREE.MeshToonMaterial({ color: 0x111622, side: THREE.DoubleSide })
  );
  rightBrow.position.set(0.055, 0.25, 0.20);
  rightBrow.rotation.z = -0.32; // mirrored swept-back angle
  headGroup.add(rightBrow);

  // === 3D Nose (properly positioned between eyes) ===
  const noseGeo = new THREE.ConeGeometry(0.018, 0.042, 6);
  const noseMat = new THREE.MeshToonMaterial({ color: 0x111622, side: THREE.DoubleSide });
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.set(0, 0.155, 0.19);
  nose.rotation.x = -0.15; // slight tilt for natural look
  headGroup.add(nose);

  // === 3D Mouth (confident neutral expression - slight smile) ===
  const mouthWidth = 0.07;
  const mouthHeight = 0.018;
  const mouthDepth = 0.006;

  const mouthGeo = new THREE.BoxGeometry(mouthWidth, mouthHeight, mouthDepth);
  const mouthMat = new THREE.MeshToonMaterial({ color: 0x5c342b, side: THREE.DoubleSide });
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.position.set(0, 0.115, 0.19);
  // Shape into a slight smile (concave curve toward +Y)
  mouth.rotation.x = 0.08;
  mouth.rotation.z = 0.05;
  headGroup.add(mouth);

  // Ears (existing - preserved as-is)
  const earGeo = track(new THREE.SphereGeometry(0.038, 10, 10));
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(-0.205, 0.17, 0);
  earL.scale.set(0.55, 1.15, 0.72);
  addOutline(earL, outlineMat, 1.08);
  headGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, skinMat);
  earR.position.set(0.205, 0.17, 0);
  earR.scale.set(0.55, 1.15, 0.72);
  addOutline(earR, outlineMat, 1.08);
  headGroup.add(earR);

  // ICONIC BLACK SPIKY ANIME HAIR (Sasuke Uchiha-inspired silhouette!)
  const hairGroup = new THREE.Group();
  hairGroup.position.y = 0.19;
  headGroup.add(hairGroup);

  // Base hair cap hugging cranium
  const cap = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.232, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat,
  );
  cap.scale.set(1.0, 1.02, 1.0);
  cap.position.set(0, 0.025, -0.02);
  cap.rotation.x = -0.18;
  addOutline(cap, outlineMat, 1.04);
  hairGroup.add(cap);

  // Helper to sculpt sharp swept anime spikes
  const addSpike = (
    px: number, py: number, pz: number,
    rx: number, ry: number, rz: number,
    radius: number, height: number,
    mat: THREE.Material = hairMat,
  ) => {
    const spike = new THREE.Mesh(track(new THREE.ConeGeometry(radius, height, 6)), mat);
    spike.position.set(px, py, pz);
    spike.rotation.set(rx, ry, rz);
    spike.scale.set(1.0, 1.0, 0.68);
    addOutline(spike, outlineMat, 1.06);
    hairGroup.add(spike);
  };

  // Dramatic swept-back fan spikes (iconic silhouette from front & side!)
  addSpike(0, 0.18, -0.26, -1.05, 0, 0, 0.11, 0.34);
  addSpike(-0.15, 0.16, -0.23, -0.95, 0.38, 0.45, 0.10, 0.34);
  addSpike(0.15, 0.16, -0.23, -0.95, -0.38, -0.45, 0.10, 0.34);
  addSpike(-0.24, 0.07, -0.16, -0.55, 0.45, 1.05, 0.095, 0.30);
  addSpike(0.24, 0.07, -0.16, -0.55, -0.45, -1.05, 0.095, 0.30);
  addSpike(-0.21, -0.05, -0.16, -0.4, 0.25, 1.38, 0.08, 0.26);
  addSpike(0.21, -0.05, -0.16, -0.4, -0.25, -1.38, 0.08, 0.26);

  // Crown & upper flared spikes
  addSpike(0, 0.28, -0.08, -0.65, 0, 0.08, 0.1, 0.26, hairHighlightMat);
  addSpike(-0.12, 0.26, -0.06, -0.58, 0.25, 0.52, 0.09, 0.24);
  addSpike(0.12, 0.26, -0.06, -0.58, -0.25, -0.52, 0.09, 0.24);

  // Cheek-framing sharp front bangs (curving downward along temples)
  addSpike(-0.185, 0.02, 0.115, 2.75, 0.2, 0.28, 0.062, 0.27);
  addSpike(0.185, 0.02, 0.115, 2.75, -0.2, -0.28, 0.062, 0.27);
  addSpike(-0.10, 0.12, 0.185, 2.65, 0.12, 0.24, 0.056, 0.21);
  addSpike(0.08, 0.11, 0.19, 2.65, -0.12, -0.16, 0.052, 0.22);
  addSpike(-0.01, 0.12, 0.20, 2.68, 0, 0.05, 0.048, 0.19, hairHighlightMat);

  // ARMS (heroic relaxed standing pose)
  const buildArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.245, 0.41, 0);
    pivot.rotation.z = side * 0.14;
    torso.add(pivot);

    // Sleeve / shoulder cap
    const shoulder = new THREE.Mesh(track(new THREE.SphereGeometry(0.082, 12, 12)), tunicMat);
    addOutline(shoulder, outlineMat, 1.06);
    pivot.add(shoulder);

    // Upper arm
    const upper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.064, 0.055, 0.26, 12)), tunicMat);
    upper.position.y = -0.14;
    addOutline(upper, outlineMat, 1.06);
    pivot.add(upper);

    // Forearm pivot
    const forearm = new THREE.Group();
    forearm.position.y = -0.27;
    forearm.rotation.x = -0.14;
    pivot.add(forearm);

    // Shinobi dark wrist/forearm bracer
    const bracer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.046, 0.24, 12)), bracerMat);
    bracer.position.y = -0.11;
    addOutline(bracer, outlineMat, 1.06);
    forearm.add(bracer);

    // Hand
    const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.046, 10, 10)), skinMat);
    hand.scale.set(0.86, 1.15, 0.72);
    hand.position.y = -0.265;
    addOutline(hand, outlineMat, 1.08);
    forearm.add(hand);

    return { pivot, forearm };
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // LEGS & BOOTS (full-body head-to-toe!)
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.095, -0.04, 0);
    pelvis.add(leg);

    // Tapered thigh
    const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.078, 0.064, 0.42, 12)), pantsMat);
    thigh.position.y = -0.2;
    addOutline(thigh, outlineMat, 1.055);
    leg.add(thigh);

    // Calf / shin boot
    const shin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.062, 0.052, 0.34, 12)), bootMat);
    shin.position.y = -0.54;
    addOutline(shin, outlineMat, 1.055);
    leg.add(shin);

    // Emerald shin guard strap accent
    const strap = new THREE.Mesh(track(new THREE.TorusGeometry(0.058, 0.008, 8, 18)), accentMat);
    strap.rotation.x = Math.PI / 2;
    strap.position.y = -0.42;
    leg.add(strap);

    // Boot foot
    const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.115, 0.088, 0.21)), bootMat);
    foot.position.set(side * 0.01, -0.74, 0.048);
    addOutline(foot, outlineMat, 1.06);
    leg.add(foot);

    // Boot sole
    const sole = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.022, 0.22)), bracerMat);
    sole.position.set(side * 0.01, -0.785, 0.048);
    leg.add(sole);

    leg.rotation.z = side * 0.03;
    return leg;
  };
  buildLeg(-1);
  buildLeg(1);

  // ============================================================
  // 3D KATANA & SCABBARD (mounted diagonally across TARA's back)
  // ============================================================
  const katanaGroup = new THREE.Group();
  katanaGroup.name = "tara_katana";
  // Positioned behind torso/waist knot so the handle rises above TARA's right
  // shoulder (-X) and the scabbard angles down past the opposite hip (+X).
  katanaGroup.position.set(-0.22, 0.56, -0.275);
  katanaGroup.rotation.set(0.05, 0.0, 0.62);
  pelvis.add(katanaGroup);

  // Dedicated katana materials (all tracked for disposal, isolated from wardrobe colors)
  const katanaBladeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe5ecf6,
      emissive: 0x475569,
      emissiveIntensity: 0.28,
      metalness: 0.55,
      roughness: 0.24,
    }),
  );
  const katanaEdgeMat = track(
    new THREE.MeshToonMaterial({
      color: 0xf8fafc,
      emissive: 0x94a3b8,
      emissiveIntensity: 0.35,
      gradientMap,
    }),
  );
  const katanaMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x1e293b,
      emissiveIntensity: 0.2,
      metalness: 0.52,
      roughness: 0.32,
    }),
  );
  const katanaScabbardMat = track(
    new THREE.MeshToonMaterial({
      color: 0x101726,
      gradientMap,
    }),
  );
  const katanaHandleMat = track(
    new THREE.MeshToonMaterial({
      color: 0x222630,
      gradientMap,
    }),
  );
  const katanaWrapMat = track(
    new THREE.MeshToonMaterial({
      color: 0x5c4ea6,
      gradientMap,
    }),
  );
  const katanaAccentMat = track(
    new THREE.MeshToonMaterial({
      color: 0x7665cc,
      gradientMap,
    }),
  );
  const katanaGuardPlateMat = track(
    new THREE.MeshToonMaterial({
      color: 0x1f2533,
      gradientMap,
    }),
  );

  // Long curved metallic silver blade (partially drawn at mouth so the gleaming
  // edge is clearly visible between the tsuba and the scabbard koiguchi).
  const bladeGeo = track(createKatanaBladeGeometry(-0.008, -0.78, 22));
  const bladeMesh = new THREE.Mesh(bladeGeo, katanaBladeMat);
  bladeMesh.name = "katana_blade";
  addOutline(bladeMesh, outlineMat, 1.045);
  katanaGroup.add(bladeMesh);

  // Anime-style bright polished cutting edge highlight strip
  const edgeGeo = track(createKatanaEdgeStripGeometry(-0.01, -0.775, 22));
  const edgeMesh = new THREE.Mesh(edgeGeo, katanaEdgeMat);
  edgeMesh.name = "katana_blade_edge";
  katanaGroup.add(edgeMesh);

  // Metallic blade collar (habaki) seated right below the guard
  const habakiGeo = track(createCurvedOvalShaftGeometry(-0.008, -0.044, 0.024, 0.012, 0.023, 0.011, 4, 12));
  const habakiMesh = new THREE.Mesh(habakiGeo, katanaMetalMat);
  habakiMesh.name = "katana_habaki";
  addOutline(habakiMesh, outlineMat, 1.06);
  katanaGroup.add(habakiMesh);

  // Detailed slightly oval hand guard (tsuba)
  const guardPlateGeo = track(new THREE.CylinderGeometry(1, 1, 0.016, 24));
  const guardMesh = new THREE.Mesh(guardPlateGeo, katanaGuardPlateMat);
  guardMesh.name = "katana_guard";
  guardMesh.scale.set(0.068, 1, 0.052);
  addOutline(guardMesh, outlineMat, 1.055);
  katanaGroup.add(guardMesh);

  // Metallic outer rim around the oval tsuba
  const guardRimGeo = track(new THREE.TorusGeometry(0.98, 0.11, 10, 28));
  const guardRim = new THREE.Mesh(guardRimGeo, katanaMetalMat);
  guardRim.name = "katana_guard_rim";
  guardRim.rotation.x = Math.PI / 2;
  guardRim.scale.set(1.0, 1.0, 0.11);
  guardMesh.add(guardRim);

  // Seppa spacer washers flanking the guard
  const seppaGeo = track(new THREE.CylinderGeometry(0.55, 0.55, 0.008, 16));
  const seppaTop = new THREE.Mesh(seppaGeo, katanaMetalMat);
  seppaTop.position.y = 0.011;
  guardMesh.add(seppaTop);
  const seppaBot = new THREE.Mesh(seppaGeo, katanaMetalMat);
  seppaBot.position.y = -0.011;
  guardMesh.add(seppaBot);

  // Four subtle purple enamel inlays on the tsuba matching TARA's waist rope
  const inlayGeo = track(new THREE.OctahedronGeometry(0.095));
  const inlayCoords: Array<[number, number]> = [
    [0.74, 0],
    [-0.74, 0],
    [0, 0.68],
    [0, -0.68],
  ];
  for (let i = 0; i < inlayCoords.length; i++) {
    const [ix, iz] = inlayCoords[i]!;
    const inlay = new THREE.Mesh(inlayGeo, katanaAccentMat);
    inlay.position.set(ix, 0.009, iz);
    inlay.scale.set(0.95, 0.06, 0.95);
    guardMesh.add(inlay);
  }

  // Dark charcoal handle (tsuka)
  const handleGeo = track(createCurvedOvalShaftGeometry(0.012, 0.305, 0.023, 0.016, 0.021, 0.015, 10, 14));
  const handleMesh = new THREE.Mesh(handleGeo, katanaHandleMat);
  handleMesh.name = "katana_handle";
  addOutline(handleMesh, outlineMat, 1.06);
  katanaGroup.add(handleMesh);

  // Purple diamond-shaped grip wrapping (tsuka-ito) encircling front & back of handle
  const wrapGroup = new THREE.Group();
  wrapGroup.name = "katana_handle_wrap";
  const wrapRingGeo = track(new THREE.TorusGeometry(1, 0.145, 8, 20));
  const wrapCourses = 6;
  for (let i = 0; i < wrapCourses; i++) {
    const wy = 0.056 + i * 0.04;
    const wx = katanaSoriX(wy);
    const bandA = new THREE.Mesh(wrapRingGeo, katanaWrapMat);
    bandA.position.set(wx, wy, 0);
    bandA.scale.set(0.0245, 0.0185, 0.028);
    bandA.rotation.set(Math.PI / 2, 0.62, 0);
    wrapGroup.add(bandA);

    const bandB = new THREE.Mesh(wrapRingGeo, i % 2 === 0 ? katanaAccentMat : katanaWrapMat);
    bandB.position.set(wx, wy, 0);
    bandB.scale.set(0.0245, 0.0185, 0.028);
    bandB.rotation.set(Math.PI / 2, -0.62, 0);
    wrapGroup.add(bandB);
  }
  handleMesh.add(wrapGroup);

  // Subtle metallic menuki ornaments tucked at mid-grip on both sides
  const menukiGeo = track(new THREE.OctahedronGeometry(0.0065));
  const midWrapY = 0.165;
  const menukiFront = new THREE.Mesh(menukiGeo, katanaMetalMat);
  menukiFront.name = "katana_handle_menuki";
  menukiFront.position.set(katanaSoriX(midWrapY), midWrapY, 0.0175);
  menukiFront.scale.set(1.1, 1.35, 0.55);
  handleMesh.add(menukiFront);
  const menukiBack = new THREE.Mesh(menukiGeo, katanaMetalMat);
  menukiBack.position.set(katanaSoriX(midWrapY), midWrapY, -0.0175);
  menukiBack.scale.set(1.1, 1.35, 0.55);
  handleMesh.add(menukiBack);

  // Metallic handle collar (fuchi) above guard
  const fuchiGeo = track(createCurvedOvalShaftGeometry(0.012, 0.04, 0.026, 0.0185, 0.026, 0.0185, 2, 14));
  const fuchiMesh = new THREE.Mesh(fuchiGeo, katanaMetalMat);
  fuchiMesh.name = "katana_handle_fuchi";
  addOutline(fuchiMesh, outlineMat, 1.06);
  handleMesh.add(fuchiMesh);

  // Metallic pommel cap (kashira) + subtle purple cord ring
  const kashiraGeo = track(createCurvedOvalShaftGeometry(0.286, 0.318, 0.024, 0.0175, 0.019, 0.014, 3, 14));
  const kashiraMesh = new THREE.Mesh(kashiraGeo, katanaMetalMat);
  kashiraMesh.name = "katana_handle_kashira";
  addOutline(kashiraMesh, outlineMat, 1.06);
  handleMesh.add(kashiraMesh);

  const pommelRingGeo = track(new THREE.TorusGeometry(0.011, 0.0032, 8, 16));
  const pommelRing = new THREE.Mesh(pommelRingGeo, katanaAccentMat);
  pommelRing.position.set(katanaSoriX(0.324), 0.324, 0);
  pommelRing.rotation.y = Math.PI / 2;
  handleMesh.add(pommelRing);

  // Dark navy/black curved scabbard (saya), cracked open below the habaki so
  // the gleaming metallic silver blade and edge remain visibly exposed.
  const scabbardGeo = track(
    createCurvedOvalShaftGeometry(-0.155, -0.905, 0.03, 0.018, 0.025, 0.015, 22, 14),
  );
  const scabbardMesh = new THREE.Mesh(scabbardGeo, katanaScabbardMat);
  scabbardMesh.name = "katana_scabbard";
  addOutline(scabbardMesh, outlineMat, 1.055);
  katanaGroup.add(scabbardMesh);

  // Scabbard mouth collar (koiguchi) with purple accent ring
  const koiguchiGeo = track(
    createCurvedOvalShaftGeometry(-0.15, -0.192, 0.0335, 0.0205, 0.032, 0.0198, 3, 14),
  );
  const koiguchiMesh = new THREE.Mesh(koiguchiGeo, katanaMetalMat);
  koiguchiMesh.name = "katana_scabbard_koiguchi";
  addOutline(koiguchiMesh, outlineMat, 1.06);
  scabbardMesh.add(koiguchiMesh);

  const koiguchiTrimGeo = track(new THREE.TorusGeometry(1, 0.14, 8, 20));
  const koiguchiTrim = new THREE.Mesh(koiguchiTrimGeo, katanaAccentMat);
  koiguchiTrim.position.set(katanaSoriX(-0.198), -0.198, 0);
  koiguchiTrim.rotation.x = Math.PI / 2;
  koiguchiTrim.scale.set(0.0315, 0.0195, 0.032);
  scabbardMesh.add(koiguchiTrim);

  // Kurikata mounting collar & purple braided sageo cord wraps
  const kurikataGeo = track(
    createCurvedOvalShaftGeometry(-0.265, -0.345, 0.0325, 0.0198, 0.0318, 0.0194, 4, 14),
  );
  const kurikataMesh = new THREE.Mesh(kurikataGeo, katanaWrapMat);
  kurikataMesh.name = "katana_scabbard_kurikata";
  addOutline(kurikataMesh, outlineMat, 1.06);
  scabbardMesh.add(kurikataMesh);

  const sageoRingGeo = track(new THREE.TorusGeometry(1, 0.15, 8, 20));
  for (let i = 0; i < 3; i++) {
    const sy = -0.278 - i * 0.025;
    const sageo = new THREE.Mesh(sageoRingGeo, i === 1 ? katanaAccentMat : katanaWrapMat);
    sageo.position.set(katanaSoriX(sy), sy, 0);
    sageo.rotation.x = Math.PI / 2 + (i === 1 ? 0.14 : -0.1);
    sageo.scale.set(0.0345, 0.022, 0.035);
    scabbardMesh.add(sageo);
  }

  // Mid-scabbard metallic band & subtle purple accent trim
  const midBandGeo = track(
    createCurvedOvalShaftGeometry(-0.56, -0.595, 0.0298, 0.0182, 0.0294, 0.0179, 2, 14),
  );
  const midBand = new THREE.Mesh(midBandGeo, katanaMetalMat);
  midBand.name = "katana_scabbard_band";
  addOutline(midBand, outlineMat, 1.06);
  scabbardMesh.add(midBand);

  const midTrim = new THREE.Mesh(koiguchiTrimGeo, katanaAccentMat);
  midTrim.position.set(katanaSoriX(-0.602), -0.602, 0);
  midTrim.rotation.x = Math.PI / 2;
  midTrim.scale.set(0.029, 0.018, 0.028);
  scabbardMesh.add(midTrim);

  // Scabbard bottom end cap (kojiri)
  const kojiriGeo = track(
    createCurvedOvalShaftGeometry(-0.88, -0.945, 0.0278, 0.017, 0.0215, 0.013, 4, 14),
  );
  const kojiriMesh = new THREE.Mesh(kojiriGeo, katanaMetalMat);
  kojiriMesh.name = "katana_scabbard_kojiri";
  addOutline(kojiriMesh, outlineMat, 1.06);
  scabbardMesh.add(kojiriMesh);

  // Rear mounting strap connecting the scabbard's upper collar cleanly into the
  // back of the tunic (well above the purple waist rope) so the katana never
  // reads as floating separately from TARA's body when viewed from the side.
  const mountStrapGeo = track(new THREE.BoxGeometry(0.038, 0.052, 0.19));
  const mountStrap = new THREE.Mesh(mountStrapGeo, sashTrimMat);
  mountStrap.name = "katana_mount_strap";
  mountStrap.position.set(katanaSoriX(-0.305), -0.305, 0.095);
  addOutline(mountStrap, outlineMat, 1.06);
  katanaGroup.add(mountStrap);

  // ============================================================
  // 3D WARDROBE ATTACHMENTS (mapped cleanly to bone groups!)
  // ============================================================
  // 1. Sprout Hat (head top)
  const sproutGroup = new THREE.Group();
  sproutGroup.position.set(0, 0.46, -0.01);
  sproutGroup.visible = false;
  const stem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.012, 0.016, 0.14, 8)),
    track(new THREE.MeshToonMaterial({ color: 0x16a34a, gradientMap })),
  );
  stem.position.y = 0.06;
  sproutGroup.add(stem);
  const leafGeo = track(new THREE.SphereGeometry(0.055, 10, 8));
  const leafMat = track(new THREE.MeshToonMaterial({ color: 0x4ade80, gradientMap }));
  const leafL = new THREE.Mesh(leafGeo, leafMat);
  leafL.position.set(-0.058, 0.13, 0);
  leafL.scale.set(1.3, 0.35, 0.72);
  leafL.rotation.z = 0.42;
  sproutGroup.add(leafL);
  const leafR = new THREE.Mesh(leafGeo, leafMat);
  leafR.position.set(0.058, 0.13, 0);
  leafR.scale.set(1.3, 0.35, 0.72);
  leafR.rotation.z = -0.42;
  sproutGroup.add(leafR);
  headGroup.add(sproutGroup);

  // 2. Gold Mastery Crown
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 0.42, 0);
  crownGroup.visible = false;
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.72, roughness: 0.25 }),
  );
  const crownBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.155, 0.145, 0.085, 16)), goldMat);
  crownGroup.add(crownBand);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const pt = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.095, 4)), goldMat);
    pt.position.set(Math.cos(a) * 0.13, 0.08, Math.sin(a) * 0.13);
    crownGroup.add(pt);
  }
  const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.026)), accentMat);
  gem.position.set(0, 0.005, 0.155);
  crownGroup.add(gem);
  headGroup.add(crownGroup);

  // 3. DSA Wizard Hat
  const wizardGroup = new THREE.Group();
  wizardGroup.position.set(0, 0.39, -0.01);
  wizardGroup.rotation.x = -0.08;
  wizardGroup.visible = false;
  const wizMat = track(new THREE.MeshToonMaterial({ color: 0x312e81, gradientMap }));
  const brim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.33, 0.022, 24)), wizMat);
  addOutline(brim, outlineMat, 1.04);
  wizardGroup.add(brim);
  const cone = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.42, 18)), wizMat);
  cone.position.y = 0.22;
  cone.rotation.z = -0.14;
  addOutline(cone, outlineMat, 1.04);
  wizardGroup.add(cone);
  const wizBand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.172, 0.18, 0.045, 18)), accentMat);
  wizBand.position.y = 0.032;
  wizardGroup.add(wizBand);
  headGroup.add(wizardGroup);

  // 4. Glasses (Coder Glasses / Cyber Visor)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.185, 0.214);
  glassesGroup.visible = false;
  const frameMat = track(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const lensL = new THREE.Mesh(track(new THREE.BoxGeometry(0.098, 0.052, 0.012)), frameMat);
  lensL.position.x = -0.068;
  glassesGroup.add(lensL);
  const lensR = new THREE.Mesh(track(new THREE.BoxGeometry(0.098, 0.052, 0.012)), frameMat);
  lensR.position.x = 0.068;
  glassesGroup.add(lensR);
  const glassBridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.012, 0.012)), frameMat);
  glassesGroup.add(glassBridge);
  headGroup.add(glassesGroup);

  const visorGroup = new THREE.Group();
  visorGroup.position.set(0, 0.185, 0.212);
  visorGroup.visible = false;
  const visorMesh = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.255, 0.058, 0.025)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.58,
      }),
    ),
  );
  visorGroup.add(visorMesh);
  headGroup.add(visorGroup);

  // 5. Scarf (neck wrap)
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(0, 0.49, 0.01);
  scarfGroup.visible = false;
  const scarfMat = track(new THREE.MeshToonMaterial({ color: 0x34d399, gradientMap }));
  const scarfLoop = new THREE.Mesh(track(new THREE.TorusGeometry(0.125, 0.042, 10, 22)), scarfMat);
  scarfLoop.rotation.x = Math.PI / 2;
  addOutline(scarfLoop, outlineMat, 1.05);
  scarfGroup.add(scarfLoop);
  const scarfTail = new THREE.Mesh(track(new THREE.BoxGeometry(0.068, 0.28, 0.024)), scarfMat);
  scarfTail.position.set(0.095, -0.14, 0.13);
  scarfTail.rotation.z = 0.14;
  addOutline(scarfTail, outlineMat, 1.06);
  scarfGroup.add(scarfTail);
  torso.add(scarfGroup);

  // 6. Dev Headset
  const headsetGroup = new THREE.Group();
  headsetGroup.position.set(0, 0.19, 0);
  headsetGroup.visible = false;
  const cupGeo = track(new THREE.CylinderGeometry(0.06, 0.06, 0.045, 16));
  const cupL = new THREE.Mesh(cupGeo, bracerMat);
  cupL.rotation.z = Math.PI / 2;
  cupL.position.set(-0.228, -0.02, 0.01);
  headsetGroup.add(cupL);
  const cupR = new THREE.Mesh(cupGeo, bracerMat);
  cupR.rotation.z = Math.PI / 2;
  cupR.position.set(0.228, -0.02, 0.01);
  headsetGroup.add(cupR);
  const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.23, 0.016, 8, 28, Math.PI)), accentMat);
  band.position.y = 0.02;
  headsetGroup.add(band);
  headGroup.add(headsetGroup);

  // 7. Orbiting Floating Code Holo Accessory
  const holoGroup = new THREE.Group();
  holoGroup.position.set(0.46, 1.48, 0.08);
  holoGroup.visible = false;
  const holoCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.075)), accentMat);
  holoGroup.add(holoCore);
  const holoRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.01, 8, 28)), accentMat);
  holoRing.rotation.x = Math.PI * 0.35;
  holoGroup.add(holoRing);
  root.add(holoGroup);

  // Animation state
  let nextBlinkAt = 2.6;
  let blinkElapsed = -1;
  let greetTimer = 0;
  let manualYaw = 0;
  let currentYaw = 0;
  let currentLookX = 0;
  let currentLookY = 0;
  let currentRingColor = new THREE.Color(0x34d399);
  const targetRingColor = new THREE.Color(0x34d399);

  const setMood = (mood: Tara3DMood) => {
    currentMood = mood;
    faceMat.map = getFaceTex(mood);
    faceMat.needsUpdate = true;
    if (mood === "sad") targetRingColor.setHex(0xfbbf24);
    else if (mood === "happy") targetRingColor.setHex(0x4ade80);
    else targetRingColor.setHex(0x2dd4bf);
  };
  setMood(initialMood);

  const setWardrobe = (state: WardrobeState) => {
    const eq = state.equipped;
    let mapped = 0;

    // Headgear
    sproutGroup.visible = eq.hats === "sprout-hat";
    crownGroup.visible = eq.hats === "gold-crown";
    wizardGroup.visible = eq.hats === "wizard-hat";
    if (sproutGroup.visible || crownGroup.visible || wizardGroup.visible) mapped += 1;

    // Glasses
    glassesGroup.visible = eq.glasses === "study-glasses";
    visorGroup.visible = eq.glasses === "glasses-cyber-visor";
    if (glassesGroup.visible || visorGroup.visible) mapped += 1;

    // Scarf
    scarfGroup.visible = eq.scarves === "mint-scarf" || eq.scarves === "scarf-forest-knit";
    if (eq.scarves === "scarf-forest-knit") scarfMat.color.setHex(0x166534);
    else scarfMat.color.setHex(0x34d399);
    if (scarfGroup.visible) mapped += 1;

    // Accessories
    headsetGroup.visible = eq.accessories === "acc-dev-headset";
    holoGroup.visible = eq.accessories === "acc-code-holo";
    if (headsetGroup.visible || holoGroup.visible) mapped += 1;

    // Hair highlight tints
    if (eq.hairstyles === "hair-emerald-tips") {
      hairHighlightMat.color.setHex(0x34d399);
      mapped += 1;
    } else if (eq.hairstyles === "hair-silver-streak") {
      hairHighlightMat.color.setHex(0xcbd5e1);
      mapped += 1;
    } else {
      hairHighlightMat.color.setHex(0x24304d);
    }

    // Upper outfit color mapping (preserves sleek figurine silhouette)
    if (eq.special_outfits === "outfit-scholar-cloak") {
      tunicMat.color.setHex(0x0f4c3a);
      mapped += 1;
    } else if (eq.special_outfits === "outfit-apex-armor") {
      tunicMat.color.setHex(0x1e3a3a);
      mapped += 1;
    } else if (eq.hoodies === "green-hoodie") {
      tunicMat.color.setHex(0x15803d);
      mapped += 1;
    } else if (eq.hoodies === "hoodie-cyber-night") {
      tunicMat.color.setHex(0x131e28);
      mapped += 1;
    } else if (eq.jackets === "jacket-varsity-neon") {
      tunicMat.color.setHex(0x0e3b2f);
      mapped += 1;
    } else if (eq.jackets === "jacket-emerald-tech") {
      tunicMat.color.setHex(0x183232);
      mapped += 1;
    } else if (eq.tshirts === "tee-binary-mint") {
      tunicMat.color.setHex(0x104f3f);
      mapped += 1;
    } else if (eq.tshirts === "tee-classic-dev") {
      tunicMat.color.setHex(0x263238);
      mapped += 1;
    } else {
      tunicMat.color.setHex(0x1b2436);
    }

    // Pants & boots tint mapping
    if (eq.pants === "pants-cargo-slate") {
      pantsMat.color.setHex(0x334155);
      mapped += 1;
    } else if (eq.pants === "pants-emerald-joggers") {
      pantsMat.color.setHex(0x102826);
      mapped += 1;
    } else {
      pantsMat.color.setHex(0x1a1e2b);
    }

    if (eq.shoes === "shoes-mint-hightop") {
      bootMat.color.setHex(0xdcfce7);
      mapped += 1;
    } else if (eq.shoes === "shoes-cyber-runner") {
      bootMat.color.setHex(0x162228);
      mapped += 1;
    } else {
      bootMat.color.setHex(0x121723);
    }

    return { mapped3DCount: mapped, custom2DCount: state.customItems.length };
  };

  const triggerGreet = () => {
    greetTimer = 0.75;
  };

  const setManualYawOffset = (rad: number) => {
    manualYaw = rad;
  };

  const update = (
    dt: number,
    elapsed: number,
    lookX: number,
    lookY: number,
    reducedMotion: boolean,
  ) => {
    // Smooth mood aura color transition
    currentRingColor.lerp(targetRingColor, Math.min(1, dt * 4));
    accentMat.color.copy(currentRingColor);
    accentMat.emissive.copy(currentRingColor);
    innerDiscMat.color.copy(currentRingColor);

    const motionScale = reducedMotion ? 0.15 : 1;
    const breathFreq = currentMood === "happy" ? 2.4 : currentMood === "sad" ? 1.45 : 1.9;
    const breath = Math.sin(elapsed * breathFreq);

    // Subtle floating idle hover + breathing chest expansion
    body.position.y = breath * 0.014 * motionScale;
    torso.scale.set(
      1 + breath * 0.014 * motionScale,
      1 + breath * 0.012 * motionScale,
      1 + breath * 0.018 * motionScale,
    );

    // Ring aura gentle pulse
    const ringPulse = 1 + Math.sin(elapsed * 2.2) * 0.045 * motionScale;
    ringMesh.scale.set(ringPulse, ringPulse, 1);

    // Pointer-reactive smooth head look & torso sway
    currentLookX += (lookX - currentLookX) * Math.min(1, dt * 5);
    currentLookY += (lookY - currentLookY) * Math.min(1, dt * 5);

    const greetWave = greetTimer > 0 ? Math.sin((greetTimer / 0.75) * Math.PI) : 0;
    if (greetTimer > 0) greetTimer = Math.max(0, greetTimer - dt);

    const moodPitch = currentMood === "sad" ? 0.12 : currentMood === "happy" ? -0.04 : 0;
    headGroup.rotation.y = currentLookX * 0.34 * motionScale + Math.sin(elapsed * 0.7) * 0.06 * motionScale;
    headGroup.rotation.x =
      moodPitch + currentLookY * 0.16 * motionScale + greetWave * 0.18 + Math.sin(elapsed * 1.1) * 0.025 * motionScale;
    headGroup.rotation.z =
      (currentMood === "sad" ? 0.06 : 0) + Math.sin(elapsed * 0.55) * 0.03 * motionScale;

    // Gentle shoulder & arm sway + welcome wave on click!
    leftArm.pivot.rotation.z = -0.14 - breath * 0.025 * motionScale;
    leftArm.pivot.rotation.x = Math.sin(elapsed * 1.3) * 0.03 * motionScale;
    rightArm.pivot.rotation.z = 0.14 + breath * 0.025 * motionScale + greetWave * 0.72;
    rightArm.forearm.rotation.x = -0.14 - greetWave * 0.85;
    rightArm.forearm.rotation.z = greetWave * Math.sin(elapsed * 14) * 0.25;

    // Manual drag rotation with smooth spring-back
    currentYaw += (manualYaw - currentYaw) * Math.min(1, dt * 6);
    root.rotation.y = currentYaw + Math.sin(elapsed * 0.45) * 0.06 * motionScale;

    // Natural randomized blinking (with occasional double-blink)
    if (!reducedMotion && elapsed >= nextBlinkAt && blinkElapsed < 0) {
      blinkElapsed = 0;
    }
    if (blinkElapsed >= 0) {
      blinkElapsed += dt;
      const dur = 0.15;
      const phase = blinkElapsed / dur;
      if (phase >= 1) {
        blinkElapsed = -1;
        leftEyelid.visible = false;
        rightEyelid.visible = false;
        nextBlinkAt = elapsed + (Math.random() < 0.2 ? 0.22 : 2.8 + Math.random() * 2.8);
      } else {
        const closeAmt = Math.sin(phase * Math.PI);
        leftEyelid.visible = closeAmt > 0.06;
        rightEyelid.visible = closeAmt > 0.06;
        leftEyelid.scale.y = Math.max(0.04, closeAmt * 1.15);
        rightEyelid.scale.y = Math.max(0.04, closeAmt * 1.15);
      }
    }

    // Secondary motion on attached 3D accessories
    if (sproutGroup.visible) {
      sproutGroup.rotation.z = Math.sin(elapsed * 2.6) * 0.09 * motionScale;
    }
    if (scarfGroup.visible) {
      scarfTail.rotation.x = Math.sin(elapsed * 2.1) * 0.08 * motionScale;
    }
    if (holoGroup.visible) {
      holoGroup.position.y = 1.48 + Math.sin(elapsed * 2.8) * 0.05 * motionScale;
      holoCore.rotation.y += dt * 1.4;
      holoRing.rotation.z += dt * 0.9;
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    isExternalGlb: false,
    setMood,
    setWardrobe,
    triggerGreet,
    setManualYawOffset,
    update,
    dispose,
  };
}
