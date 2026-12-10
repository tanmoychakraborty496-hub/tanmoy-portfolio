"use client";

import { MEDIA_ORIGIN } from "@/lib/media";
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { PhotoAvatar } from "./PhotoAvatar";
import { sceneState, SCENE_READY_EVENT } from "./sceneState";
import { color } from "@/lib/tokens";
import { useSite } from "@/components/providers/SiteProvider";

/**
 * Set this to a .glb path (e.g. "/models/tanmoy-avatar.glb") once a fully
 * modelled avatar is ready. Put the file in /public/models. A bone or node
 * named "Head" will follow the cursor. While null, the depth-relief
 * PhotoAvatar (built from public/images/tanmoy-avatar.webp) is used.
 */
const avatarModelUrl: string | null = null;

/**
 * WebGL can fail at runtime (blocklisted GPU, context limit, privacy
 * settings) even when it is "supported" — Canvas's `fallback` only covers
 * the unsupported case. Catch the error, show the static portrait, and
 * release the loader instead of crashing the page.
 */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    window.dispatchEvent(new Event(SCENE_READY_EVENT));
  }
  render() {
    return this.state.failed ? <StaticFallback /> : this.props.children;
  }
}

export default function HeroScene() {
  return (
    <SceneBoundary>
      <Scene />
    </SceneBoundary>
  );
}

function Scene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Under the loader the scene renders on demand only (a warm-up frame that
  // compiles shaders and uploads textures), so it doesn't compete with the
  // intro animation; it runs continuously once the page is revealed.
  const { ready } = useSite();

  // Pause rendering when the hero is off-screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      className="absolute inset-0"
      role="img"
      aria-label="Interactive 3D portrait of Tanmoy Chakraborty in a hoodie with headphones, holding a stylus"
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={!visible ? "never" : ready ? "always" : "demand"}
        camera={{ position: [0, 1.6, 10], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        fallback={<StaticFallback />}
      >
        <Suspense fallback={null}>
          <Rig>
            {avatarModelUrl ? (
              <ModelAvatar url={avatarModelUrl} />
            ) : (
              <PhotoAvatar position={[0, 1.15, 0]} />
            )}
          </Rig>
          {/* Outside the Rig so the accents stay in the margins, not on the portrait. */}
          <FloatingObjects />

          {/* Light for the floating accents (the avatar shader lights itself). */}
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 6, 4]} intensity={1.8} color="#fff1e6" />
          <pointLight position={[-3, 3.2, 2]} intensity={18} color={color.coral} distance={10} />
          <ReadySignal />
        </Suspense>
      </Canvas>
    </div>
  );
}

/** Shown only if WebGL is unavailable. */
function StaticFallback() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${MEDIA_ORIGIN}/images/tanmoy-avatar.webp`}
      // Same CORS mode as the preload and the 3D texture → one download.
      crossOrigin="anonymous"
      alt=""
      className="absolute inset-0 m-auto h-full w-full object-contain [mask-image:radial-gradient(closest-side,black_60%,transparent)]"
    />
  );
}

/** Whole-scene parallax: reacts to pointer + scroll progress. */
function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!g.current) return;
    const p = sceneState.heroProgress;
    const damp = THREE.MathUtils.damp;
    // Landscape: place the portrait so the FACE sits ~64% across the screen,
    // leaving the left side for the name. Visible half-width at the avatar
    // plane is tan(15°)·10·aspect ≈ 2.68·aspect world units; the face sits
    // ~0.21 units right of the image centre. Portrait screens stay centred
    // (the copy is stacked above the canvas there), blending in between.
    const aspect = state.size.width / state.size.height;
    const landscape = THREE.MathUtils.clamp((aspect - 1) / 0.25, 0, 1);
    const FACE_AT = 0.64;
    const baseX = landscape * ((2 * FACE_AT - 1) * 2.68 * aspect - 0.21);
    // Portrait screens (tablet / mobile): smaller character, sitting lower.
    const portrait = aspect < 1;
    const baseScale = portrait ? THREE.MathUtils.clamp(aspect * 1.2, 0.6, 0.95) : 1;
    g.current.position.x = damp(g.current.position.x, baseX + state.pointer.x * 0.12, 3, dt);
    g.current.position.y = damp(g.current.position.y, -p * 1.4, 6, dt);
    g.current.rotation.x = damp(g.current.rotation.x, p * 0.15, 6, dt);
    const s = baseScale * (1 - p * 0.15);
    g.current.scale.setScalar(damp(g.current.scale.x, s, 6, dt));
    state.camera.lookAt(0, 1.15, 0);
  });
  return <group ref={g}>{children}</group>;
}

/** Two small floating accents in front of the relief, for depth. */
function FloatingObjects() {
  const portrait = useThree((s) => s.size.width < s.size.height);
  const vp = useThree((s) => s.viewport);
  if (portrait) return null;
  // Torus sits in the empty band left of the portrait, between the role text
  // and the social links: 28% across, 66% down, at any aspect ratio.
  const torus: [number, number, number] = [(0.28 - 0.5) * vp.width, 1.15 + (0.5 - 0.66) * vp.height, 1];
  return (
    <group>
      <Float speed={1.6} rotationIntensity={1.2} floatIntensity={1.4}>
        <mesh position={torus}>
          <torusGeometry args={[0.2, 0.07, 24, 64]} />
          <meshStandardMaterial color={color.coral} roughness={0.25} metalness={0.2} />
        </mesh>
      </Float>
      <Float speed={2} rotationIntensity={2} floatIntensity={1.2}>
        <mesh position={[2.75, 1.45, 1]}>
          <icosahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color={color.text} roughness={0.3} flatShading />
        </mesh>
      </Float>
    </group>
  );
}

/** Optional GLB avatar. Head follows the pointer if a "Head" node exists. */
function ModelAvatar({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const headRef = useRef<THREE.Object3D | null>(null);
  useEffect(() => {
    scene.traverse((o) => {
      if (!headRef.current && /head/i.test(o.name)) headRef.current = o;
    });
  }, [scene]);
  useFrame((state, dt) => {
    const h = headRef.current;
    if (!h) return;
    h.rotation.y = THREE.MathUtils.damp(h.rotation.y, state.pointer.x * 0.5, 5, dt);
    h.rotation.x = THREE.MathUtils.damp(h.rotation.x, -state.pointer.y * 0.25, 5, dt);
  });
  return <primitive object={scene} position={[0, -0.55, 0]} />;
}

/** Notifies the loader once the first frame has rendered. */
function ReadySignal() {
  const sent = useRef(false);
  // Mounted once the textures have resolved: request a frame (demand mode).
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [invalidate]);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    requestAnimationFrame(() => window.dispatchEvent(new Event(SCENE_READY_EVENT)));
  });
  return null;
}
