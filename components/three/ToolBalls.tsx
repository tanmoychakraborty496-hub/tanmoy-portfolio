"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import { tools } from "@/lib/content";
import { color } from "@/lib/tokens";

/**
 * Physics "tool balls" — each tool is a sphere wrapped with its label.
 * Balls are pulled to the centre; the pointer pushes them around.
 */
export default function ToolBalls({ active }: { active: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = active && visible;

  return (
    <div ref={wrap} className="absolute inset-0" data-cursor="Push">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={running ? "always" : "never"}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
        }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.8} />
          <spotLight position={[20, 20, 25]} penumbra={1} angle={0.25} intensity={2} color="white" />
          <directionalLight position={[0, 5, -4]} intensity={1.5} color={color.coral} />
          <Physics gravity={[0, 0, 0]} paused={!running}>
            <Pointer />
            <Balls />
          </Physics>
          <Environment resolution={128}>
            <Lightformer form="circle" intensity={2} position={[0, 5, -9]} scale={2} />
            <Lightformer form="circle" intensity={2} color={color.coral} position={[-5, -1, -1]} scale={3} />
            <Lightformer form="circle" intensity={1.5} position={[10, 1, 0]} scale={8} />
          </Environment>
        </Suspense>
      </Canvas>
    </div>
  );
}

/** Camera distance to the z = 0 plane (see <Canvas camera>). */
const CAMERA_Z = 20;
/** On narrow screens, balls are kept within ±MOBILE_DEPTH of z = 0. */
const MOBILE_DEPTH = 1.2;

/**
 * Narrow canvases (phones): the cluster is wider than the view, so balls are
 * sized to the canvas and held between invisible side walls. The walls sit
 * inside the visible edge by the perspective enlargement at MOBILE_DEPTH, so
 * a ball touching a wall still renders inside the viewport.
 */
function useMobileFit() {
  const { viewport } = useThree();
  const mobile = viewport.width < 12;
  const magnify = CAMERA_Z / (CAMERA_Z - MOBILE_DEPTH);
  return {
    mobile,
    halfWidth: viewport.width / 2 / magnify - 0.05,
    ballScale: mobile ? Math.min(0.8, viewport.width * 0.09) : null,
    pointerRadius: mobile ? Math.max(1.1, viewport.width * 0.16) : 2,
  };
}

function MobileWalls({ halfWidth }: { halfWidth: number }) {
  const t = 0.5; // wall half-thickness
  const h = 40; // tall enough to cover the rise from below
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[t, h, 10]} position={[-(halfWidth + t), 0, 0]} />
      <CuboidCollider args={[t, h, 10]} position={[halfWidth + t, 0, 0]} />
      <CuboidCollider args={[halfWidth + 2 * t, h, t]} position={[0, 0, -(MOBILE_DEPTH + t)]} />
      <CuboidCollider args={[halfWidth + 2 * t, h, t]} position={[0, 0, MOBILE_DEPTH + t]} />
    </RigidBody>
  );
}

function Balls() {
  const { mobile, halfWidth, ballScale } = useMobileFit();
  // Repeat the set so the cluster feels full.
  const list = useMemo(() => {
    const reps = mobile ? 2 : 3;
    return Array.from({ length: tools.length * reps }, (_, i) => tools[i % tools.length]);
  }, [mobile]);

  const textures = useMemo(
    () => Object.fromEntries(tools.map((t) => [t.short + t.name, makeBallTexture(t)])),
    [],
  );

  return (
    <>
      {mobile ? <MobileWalls key={halfWidth.toFixed(2)} halfWidth={halfWidth} /> : null}
      {list.map((t, i) => (
        <Ball
          key={i}
          texture={textures[t.short + t.name]}
          scale={ballScale ?? [0.8, 1, 1.15][i % 3]}
          spawnHalfWidth={mobile ? halfWidth - (ballScale ?? 0.8) : null}
        />
      ))}
    </>
  );
}

function Ball({
  texture,
  scale,
  spawnHalfWidth,
}: {
  texture: THREE.Texture | null;
  scale: number;
  /** Mobile: start inside the walls (still rising from below). */
  spawnHalfWidth: number | null;
}) {
  const api = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);
  const r = THREE.MathUtils.randFloatSpread;
  const position = useMemo<[number, number, number]>(
    () =>
      spawnHalfWidth === null
        ? [r(20), r(20) - 25, r(10) - 5]
        : [r(spawnHalfWidth * 2), r(20) - 25, r(MOBILE_DEPTH * 2 - 0.4)],
    [r, spawnHalfWidth],
  );

  useFrame((_, delta) => {
    const body = api.current;
    if (!body) return;
    const d = Math.min(0.1, delta);
    const p = body.translation();
    vec.set(-p.x, -p.y - 0.5, -p.z).multiplyScalar(0.2 * d * 60 * scale);
    body.applyImpulse(vec, true);
  });

  return (
    <RigidBody
      ref={api}
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={position}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <mesh scale={scale} rotation={[0.3, 1, 1]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshPhysicalMaterial
          map={texture ?? undefined}
          roughness={0.35}
          clearcoat={0.6}
          clearcoatRoughness={0.3}
        />
      </mesh>
    </RigidBody>
  );
}

function Pointer() {
  const { pointerRadius } = useMobileFit();
  const ref = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ pointer, viewport }) => {
    ref.current?.setNextKinematicTranslation(
      vec.lerp(new THREE.Vector3((pointer.x * viewport.width) / 2, (pointer.y * viewport.height) / 2, 0), 0.25),
    );
  });
  return (
    <RigidBody position={[100, 100, 100]} type="kinematicPosition" colliders={false} ref={ref}>
      <BallCollider args={[pointerRadius]} />
    </RigidBody>
  );
}

/** Site font stacks (from next/font's CSS variables) for canvas text. */
function fontStack(variable: string, fallback: string) {
  const family = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return family ? `${family}, ${fallback}` : fallback;
}

/** Equirectangular label texture: tool short-code repeated around the sphere. */
function makeBallTexture(t: (typeof tools)[number]) {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  const draw = () => {
    g.globalAlpha = 1;
    g.fillStyle = t.bg;
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = t.color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    // Short code in the display face, tool name in the label face.
    g.font = `700 74px ${fontStack("--font-playfair", "Georgia, serif")}`;
    g.fillText(t.short, 128, 128);
    g.fillText(t.short, 384, 128);
    g.font = `600 17px ${fontStack("--font-montserrat", "system-ui, sans-serif")}`;
    g.globalAlpha = 0.7;
    g.fillText(t.name.toUpperCase(), 128, 180);
    g.fillText(t.name.toUpperCase(), 384, 180);
  };
  draw();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // Canvas text can't wait for web fonts — redraw once they're ready.
  document.fonts?.ready.then(() => {
    draw();
    tex.needsUpdate = true;
  });
  return tex;
}
