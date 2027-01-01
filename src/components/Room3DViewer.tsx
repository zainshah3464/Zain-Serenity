"use client";


import { useCallback, useEffect, useMemo, useRef, useState, Component } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import * as THREE from "three";

const ROOM_MODEL_URL = "/models/bedroom.glb";


function BedModel({ onReady, onError, onProgress, allowMotion }: { onReady: () => void; onError: (message?: string) => void; onProgress: (loaded: number, total: number) => void; allowMotion: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  const [loadedScene, setLoadedScene] = useState<THREE.Object3D | null>(null);
  const model = useMemo(() => loadedScene?.clone(true) ?? null, [loadedScene]);

  useEffect(() => {
    let cancelled = false;
    const decoder = new DRACOLoader();
    decoder.setDecoderPath("/draco/");
    decoder.setWorkerLimit(4);
    decoder.preload();

    const loader = new GLTFLoader();
    loader.setDRACOLoader(decoder);
    loader.load(
      ROOM_MODEL_URL,
      (gltf) => {
        if (!cancelled) setLoadedScene(gltf.scene);
      },
      (event) => { if (!cancelled) onProgress(event.loaded, event.total || 0); },
      (error) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : String(error);
          console.error("[room-3d] Original GLB load/decode failed:", error);
          onError(message);
        }
      },
    );

    return () => {
      cancelled = true;
      decoder.dispose();
    };
  }, [onError, onProgress]);

  useEffect(() => {
    if (!model) return;
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);
    const largestDimension = Math.max(size.x, size.y, size.z);
    if (bounds.isEmpty() || !Number.isFinite(largestDimension) || largestDimension <= 0) {
      onError();
      return;
    }
    const scale = 2.8 / largestDimension;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    model.updateMatrixWorld(true);
    onReady();
  }, [model, onReady, onError]);

  useFrame(({ clock }) => {
    if (!ref.current || !allowMotion) return;
    ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.035;
  });

  return model ? <group ref={ref}><primitive object={model} /></group> : null;
}

class ViewerCanvasBoundary extends Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch() { this.props.onError(); }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export default function Room3DViewer() {
  const [previewState, setPreviewState] = useState<"loading" | "ready" | "stalled" | "error">("loading");
  const [modelError, setModelError] = useState("");
  const [loadProgress, setLoadProgress] = useState(0);
  const [allowMotion, setAllowMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setAllowMotion(!preference.matches);
    syncMotion();
    preference.addEventListener("change", syncMotion);
    return () => preference.removeEventListener("change", syncMotion);
  }, []);
  const handleReady = useCallback(() => { setModelError(""); setPreviewState("ready"); }, []);
  const handleError = useCallback((message = "The original room model could not be decoded.") => { setModelError(message); setPreviewState("error"); }, []);
  const handleProgress = useCallback((loaded: number, total: number) => { if (total > 0) setLoadProgress(Math.min(100, Math.round((loaded / total) * 100))); }, []);

  useEffect(() => {
    if (previewState !== "loading") return;
    const timeout = window.setTimeout(() => setPreviewState("stalled"), 8_000);
    return () => window.clearTimeout(timeout);
  }, [previewState]);

  return (
    <>
      {(
    <div className={`viewer min-w-0 isolate still-room-3d-viewer relative w-full h-[320px] sm:h-[400px] md:h-[500px] rounded-3xl overflow-hidden border border-white/30 shadow-xl bg-[#e8e0d2] group`} data-preview-state={previewState} data-model-error={modelError || undefined} data-model-progress={loadProgress}>
      {previewState !== "ready" && (
        <div className="still-room-3d-fallback pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-3 px-6 text-center" role="status" aria-live="polite">
          {previewState !== "error" && <span className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />}
          <p className="text-sm font-semibold tracking-wide">
            {previewState === "error" ? "Interactive preview unavailable" : previewState === "stalled" ? "The room model is taking longer than expected" : "Loading the room model"}
          </p>
          <p className="max-w-sm text-xs">
            {previewState === "error" ? "The original room model could not be loaded in this browser. The room photography and booking details remain available above." : previewState === "stalled" ? "Original model is loading" + (loadProgress ? " · " + loadProgress + "% received" : "") + ". Room photography remains available above." : "The original room model is being prepared. Room photography remains available above."}
          </p>
        </div>
      )}
      <ViewerCanvasBoundary onError={handleError}>
      <Canvas camera={{ position: [4.8, 3.4, 6.2], fov: 42 }} dpr={1} gl={{ antialias: false, alpha: true, powerPreference: "low-power" }} style={{ background: "transparent" }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} />
        <hemisphereLight args={["#f1efe6", "#526052", 1.05]} />
        <BedModel onReady={handleReady} onError={handleError} onProgress={handleProgress} allowMotion={allowMotion} />
        <OrbitControls enableZoom enablePan={false} minDistance={3.2} maxDistance={9} target={[0, 0, 0]} autoRotate={allowMotion} autoRotateSpeed={0.45} minPolarAngle={0.12} maxPolarAngle={Math.PI / 2.02} enableDamping dampingFactor={0.06} />
      </Canvas>
      </ViewerCanvasBoundary>
      <div className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/75 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#17211b] backdrop-blur-md" role="status" aria-live="polite" data-testid={previewState === "stalled" ? "room-3d-stalled" : undefined} data-model-phase={previewState}>
        {previewState === "ready" ? "Interactive 3D model" : previewState === "error" ? "Interactive room preview" : previewState === "stalled" ? "Interactive model is still loading · room preview remains usable" : "Preparing room preview"}
      </div>
      {previewState === "ready" && <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/75 px-4 py-1.5 text-xs text-[#17211b] shadow-sm backdrop-blur-md pointer-events-none">Drag to rotate · Scroll to zoom</div>}
    </div>
      )}
      <style jsx global>{`.still-room-detail .still-room-3d-viewer{ border-color:var(--st-line)!important; background:var(--st-paper-muted)!important; box-shadow:none!important; border-radius:18px!important; }
html[data-theme="dark"] .still-room-detail .still-room-3d-viewer{ background:var(--st-deep-forest-2)!important; }
.still-room-3d-fallback{
  position:absolute;
  inset:0;
  z-index:1;
  overflow:hidden;
  pointer-events:none;
  background:radial-gradient(ellipse at 50% 32%,#F5F2E9 0%,#DCE3D9 56%,#C4D0C5 100%);
  color:#26342B;
}
html[data-theme="dark"] .still-room-3d-fallback{
  background:radial-gradient(ellipse at 50% 32%,#35483C 0%,#1D2A22 58%,#111A14 100%);
  color:#F1EFE6;
}

.still-room-3d-viewer .still-room-3d-stalled{
  display:grid;justify-items:start;gap:12px;width:min(390px,calc(100vw - 64px));
  padding:26px;border:1px solid var(--st-line);border-radius:18px;
  background:var(--st-soft-surface);color:var(--st-forest-ink);
  box-shadow:0 18px 55px rgba(23,33,27,.12);text-align:left;
}
.still-room-3d-viewer .still-room-3d-stalled-kicker{
  color:var(--st-clay-coral);font:8px var(--st-mono);letter-spacing:.18em;
}
.still-room-3d-viewer .still-room-3d-stalled strong{
  color:var(--st-forest-ink);font:400 24px/1.08 var(--st-serif);
}
.still-room-3d-viewer .still-room-3d-stalled p{
  margin:0;color:var(--st-muted-ink);font-size:11px;line-height:1.7;
}
html[data-theme="dark"] .still-room-3d-viewer .still-room-3d-stalled{
  background:var(--st-deep-forest-2);border-color:var(--st-line);color:var(--st-forest-ink);
}
.still-room-detail .still-room-3d-viewer,.still-room-detail .still-room-3d-viewer .still-room-3d-viewer{min-height:390px;background:radial-gradient(ellipse at 50% 32%,#F5F2E9 0%,#DCE3D9 56%,#C4D0C5 100%)!important;border:1px solid #C7D1C6!important;border-radius:20px!important}
html[data-theme=dark] .still-room-detail .still-room-3d-viewer{background:radial-gradient(ellipse at 50% 32%,#35483C 0%,#1D2A22 58%,#111A14 100%)!important;border-color:#46594A!important}
@media(max-width:767px){.still-room-detail .still-room-3d-viewer{min-height:320px!important}}
@media(prefers-reduced-motion:reduce){.still-room-detail .still-room-3d-viewer *{animation-duration:.01ms!important;transition-duration:.01ms!important}}


.viewer{min-width:0;isolation:isolate}
`}</style>
    </>
  );
}
