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

  // Ears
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
