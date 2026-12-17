"use client";
import { useRef, useState, useEffect, useCallback, useMemo, Suspense, Component } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  useGLTF,
  OrbitControls,
  ContactShadows,
  Html,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";

// Serve Draco decoder assets from this app so compressed room models never
// depend on Google's external decoder CDN.
useGLTF.setDecoderPath("/draco/");
useGLTF.setDecoderConfig({ type: "wasm" });

/* ─────────────────────────────────────
   Bed Model (slight zoom applied)
   ───────────────────────────────────── */
function BedModel({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF("/models/bedroom.glb");
  const ref = useRef<THREE.Group>(null!);
  // Fit the cloned GLB to a known viewing volume instead of relying on an
  // export-specific origin and fixed scale that can place a room off-camera.
  const model = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    model.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);
    const largestDimension = Math.max(size.x, size.y, size.z, 0.001);
    const scale = 2.8 / largestDimension;
    model.scale.setScalar(scale);
    model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    model.updateMatrixWorld(true);
    onReady();
  }, [model, onReady]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.035;
    ref.current.position.y = Math.sin(clock.getElapsedTime() * 0.6) * 0.035;
  });

  return (
    <group ref={ref}>
      <primitive object={model} />
    </group>
  );
}

function LoadingFallback({ onStalled }: { onStalled: () => void }) {
  const { progress } = useProgress();
  const [stalled, setStalled] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setStalled(true);
      onStalled();
    }, 8_000);
    return () => window.clearTimeout(timeout);
  }, [onStalled]);

  if (stalled) {
    return (
      <Html center>
        <div className="still-room-3d-stalled" role="status" aria-live="polite" data-testid="room-3d-stalled">
          <span className="still-room-3d-stalled-kicker">STILL / ROOM PREVIEW</span>
          <strong>Interactive preview is taking longer than expected.</strong>
          <p>The room photography and live availability above remain available for your stay planning.</p>
        </div>
      </Html>
    );
  }

  return (
    <Html center>
      <div className="still-room-3d-loading flex flex-col items-center justify-center bg-white/80 backdrop-blur-md rounded-2xl px-8 py-6 shadow-lg border border-white/60" role="status" aria-live="polite">
        <div className="w-8 h-8 border-2 border-teal-300 border-t-teal-600 rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium text-gray-600 mb-3">
          Loading 3D room preview…
        </p>
        <div className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
            style={{ width: String(Math.round(progress)) + "%" }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">{Math.round(progress)}%</p>
      </div>
    </Html>
  );
}

/* ─────────────────────────────────────
   Error Boundary – if model fails to load
   ───────────────────────────────────── */
class ModelErrorBoundary extends Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="still-room-3d-error still-room-3d-fallback flex items-center justify-start h-full min-h-[400px] p-8" role="status" aria-label="Static room concept preview">
          <div className="still-room-3d-fallback-copy">
            <span className="still-room-3d-fallback-kicker">STILL / ROOM PREVIEW</span>
            <h3>Room concept preview.</h3>
            <p>The interactive 3D scene is unavailable in this session. Explore the room photography and availability above.</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ─────────────────────────────────────
   Main 3D Viewer Component
   ───────────────────────────────────── */
export default function Room3DViewer() {
  const [previewState, setPreviewState] = useState<"loading" | "ready" | "stalled" | "error">("loading");
  const handleReady = useCallback(() => setPreviewState("ready"), []);
  const handleStalled = useCallback(() => setPreviewState((current) => current === "loading" ? "stalled" : current), []);
  const handleError = useCallback(() => setPreviewState("error"), []);

  return (
    <div className="still-room-3d-viewer relative w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden border border-white/60 shadow-2xl bg-gradient-to-br from-teal-50/30 to-white group" data-preview-state={previewState}>
      <ModelErrorBoundary onError={handleError}>
        <Canvas
          camera={{ position: [4.8, 3.4, 6.2], fov: 48 }}
          dpr={[1, 1.5]}
          shadows
          style={{ background: "transparent" }}
        >
          <Suspense fallback={<LoadingFallback onStalled={handleStalled} />}>
            <ambientLight intensity={0.6} />
            <directionalLight
              position={[10, 10, 5]}
              intensity={1.2}
              castShadow
              shadow-mapSize={1024}
            />
            <ContactShadows
              position={[0, -1.5, 0]}
              opacity={0.4}
              scale={10}
              blur={2}
              far={4}
            />
            <hemisphereLight args={["#F1EFE6", "#223129", 1.15]} />
            <BedModel onReady={handleReady} />
            <OrbitControls
              enableZoom={true}
              enablePan={false}
              minDistance={2.8}
              maxDistance={9}
              target={[0, 0, 0]}
              autoRotate
              autoRotateSpeed={0.6}
              minPolarAngle={0}
              maxPolarAngle={Math.PI / 2.05}
              dampingFactor={0.05}
            />
          </Suspense>
        </Canvas>
      </ModelErrorBoundary>

      {/* Bottom hint overlay (unchanged) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-gray-500 bg-white/70 backdrop-blur-md px-4 py-1.5 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        Drag to rotate • Scroll to zoom
      </div>
    </div>
  );
}