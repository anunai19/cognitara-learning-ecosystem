import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  EXTERNAL_TARA_MODEL_URL,
  buildTara3DCharacter,
  loadExternalTaraModel,
  type Tara3DController,
  type Tara3DMood,
} from "@/lib/cognitara/tara3dCharacter";
import type { WardrobeState } from "@/lib/cognitara/wardrobe";
import { cn } from "@/lib/utils";

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  try {
    const testCanvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (testCanvas.getContext("webgl2") || testCanvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export type Tara3DCompanionProps = {
  mood: Tara3DMood;
  wardrobe: WardrobeState;
  compact?: boolean;
  greetSignal?: number;
  className?: string;
  modelUrl?: string;
  onUnavailable?: () => void;
  onReady?: (info: { isExternalGlb: boolean }) => void;
};

/**
 * Full-body animated 3D anime companion rendered on a transparent WebGL canvas.
 * Supports optional external GLB/GLTF via VITE_TARA_MODEL_URL, defaulting to the
 * built-in articulated cel-shaded 3D TARA character.
 */
export function Tara3DCompanion({
  mood,
  wardrobe,
  compact = false,
  greetSignal = 0,
  className,
  modelUrl = EXTERNAL_TARA_MODEL_URL,
  onUnavailable,
  onReady,
}: Tara3DCompanionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<Tara3DController | null>(null);
  const moodRef = useRef<Tara3DMood>(mood);
  const wardrobeRef = useRef<WardrobeState>(wardrobe);
  const dragRef = useRef<{ active: boolean; startX: number; baseYaw: number }>({
    active: false,
    startX: 0,
    baseYaw: 0,
  });
  const onUnavailableRef = useRef(onUnavailable);
  const onReadyRef = useRef(onReady);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onUnavailableRef.current = onUnavailable;
  }, [onUnavailable]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  // Sync live mood changes cleanly without rebuilding WebGL context
  useEffect(() => {
    moodRef.current = mood;
    controllerRef.current?.setMood(mood);
  }, [mood]);

  // Sync equipped wardrobe items onto 3D bone attachments & outfit tints
  useEffect(() => {
    wardrobeRef.current = wardrobe;
    controllerRef.current?.setWardrobe(wardrobe);
  }, [wardrobe]);

  // Trigger smooth wave/nod when clicked
  useEffect(() => {
    if (greetSignal > 0) controllerRef.current?.triggerGreet();
  }, [greetSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      onUnavailableRef.current?.();
      return;
    }

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      onUnavailableRef.current?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.pointerEvents = "none";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.set(0, 1.08, compact ? 4.3 : 4.25);
    camera.lookAt(0, 0.96, 0);

    // Balanced anime lighting: warm key + cool sky fill + subtle emerald rim light
    const ambient = new THREE.AmbientLight(0xd8f3ea, 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6ed, 1.5);
    keyLight.position.set(2.4, 3.8, 3.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 1.15);
    rimLight.position.set(-2.6, 2.2, -2.4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(-2.0, 1.2, 2.6);
    scene.add(fillLight);

    const mountController = (ctrl: Tara3DController) => {
      if (disposed) {
        ctrl.dispose();
        return;
      }
      ctrl.setMood(moodRef.current);
      ctrl.setWardrobe(wardrobeRef.current);
      controllerRef.current = ctrl;
      scene.add(ctrl.root);
      setReady(true);
      onReadyRef.current?.({ isExternalGlb: ctrl.isExternalGlb });
    };

    // Load external GLB/GLTF only if explicitly configured via env/prop; otherwise use built-in 3D rig
    if (modelUrl) {
      void loadExternalTaraModel(modelUrl)
        .then(mountController)
        .catch(() => {
          mountController(buildTara3DCharacter(moodRef.current));
        });
    } else {
      mountController(buildTara3DCharacter(moodRef.current));
    }

    const resize = () => {
      if (!container || !renderer) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(container);

    // Subtle pointer gaze tracking across viewport
    let lookX = 0;
    let lookY = 0;
    const onPointerMove = (evt: PointerEvent) => {
      if (dragRef.current.active && controllerRef.current) {
        const deltaX = evt.clientX - dragRef.current.startX;
        controllerRef.current.setManualYawOffset(
          Math.max(-1.4, Math.min(1.4, dragRef.current.baseYaw + deltaX * 0.012)),
        );
        return;
      }
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.35;
      lookX = Math.max(-1, Math.min(1, (evt.clientX - cx) / 360));
      lookY = Math.max(-1, Math.min(1, (evt.clientY - cy) / 360));
    };

    const onPointerUp = () => {
      if (dragRef.current.active) {
        dragRef.current.active = false;
        controllerRef.current?.setManualYawOffset(0);
      }
    };

    const onContextLost = (evt: Event) => {
      evt.preventDefault();
      onUnavailableRef.current?.();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);

    const mediaReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let paused = document.hidden;

    const onVisibility = () => {
      paused = document.hidden;
      lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const tick = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(tick);
      if (paused || !renderer) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      controllerRef.current?.update(
        dt,
        elapsed,
        lookX,
        lookY,
        Boolean(mediaReduced?.matches),
      );
      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);

      controllerRef.current?.dispose();
      controllerRef.current = null;
      if (renderer) {
        renderer.dispose();
        if (canvas.parentElement === container) container.removeChild(canvas);
      }
    };
  }, [modelUrl, compact]);

  return (
    <div
      ref={containerRef}
      data-tara-3d="true"
      onPointerDown={(e) => {
        dragRef.current = { active: true, startX: e.clientX, baseYaw: 0 };
      }}
      className={cn(
        "relative h-full w-full touch-none transition-opacity duration-500",
        ready ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}

export default Tara3DCompanion;
