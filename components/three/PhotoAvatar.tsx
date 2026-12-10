"use client";

import { MEDIA_ORIGIN } from "@/lib/media";
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { color } from "@/lib/tokens";

/**
 * DEPTH-RELIEF AVATAR
 * ───────────────────
 * Tanmoy's avatar render (public/images/tanmoy-avatar.webp) is turned into real
 * 3D geometry: a subdivided plane whose vertices are pushed forward by a
 * depth map (public/images/tanmoy-avatar-depth.png, white = near), generated
 * locally with Depth Anything V2.
 *
 * Interaction:
 *  • the relief tilts toward the cursor → true parallax between face,
 *    shoulders, laptop and the background
 *  • a coral studio light follows the cursor and re-lights the surface
 *    using normals derived from the depth map
 *  • idle "breathing" on the torso + slow float
 *  • unfolds from flat to 3D once the loader finishes
 *
 * To swap in a fully modelled avatar later, set `avatarModelUrl` in
 * HeroScene.tsx — this component is then not rendered.
 */

const SRC = { color: `${MEDIA_ORIGIN}/images/tanmoy-avatar.webp`, depth: `${MEDIA_ORIGIN}/images/tanmoy-avatar-depth.png` };
const ASPECT = 1312 / 1199; // original image aspect ratio
const HEIGHT = 4.6; // world units
const WIDTH = HEIGHT * ASPECT;

const vertex = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDepthScale;
  uniform float uReveal;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vObj;

  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vDepth = d;

    vec3 p = position;
    // Torso band: near-ish depth, lower-middle of the frame.
    float body = smoothstep(0.35, 0.6, d)
               * smoothstep(0.08, 0.4, uv.y)
               * (1.0 - smoothstep(0.62, 0.85, uv.y));
    float breathe = sin(uTime * 1.5);
    p.z += (d - 0.32) * uDepthScale * uReveal + breathe * 0.014 * body;
    p.y += breathe * 0.009 * body;

    vObj = p;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform vec2 uTexel;
  uniform vec2 uSize;
  uniform float uDepthScale;
  uniform vec3 uLight;
  uniform float uLightStrength;
  uniform vec3 uCoral;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vDepth;
  varying vec3 vObj;

  void main() {
    vec3 base = texture2D(uMap, vUv).rgb;

    // Surface normal from the depth map (central differences).
    float dl = texture2D(uDepth, vUv - vec2(uTexel.x, 0.0)).r;
    float dr = texture2D(uDepth, vUv + vec2(uTexel.x, 0.0)).r;
    float dd = texture2D(uDepth, vUv - vec2(0.0, uTexel.y)).r;
    float du = texture2D(uDepth, vUv + vec2(0.0, uTexel.y)).r;
    float dzdx = (dr - dl) * uDepthScale / (2.0 * uTexel.x * uSize.x);
    float dzdy = (du - dd) * uDepthScale / (2.0 * uTexel.y * uSize.y);
    vec3 n = normalize(vec3(-dzdx, -dzdy, 1.0));

    // Coral key light that follows the cursor.
    vec3 toL = uLight - vObj;
    float dist = length(toL);
    float lambert = max(dot(n, normalize(toL)), 0.0);
    float atten = 1.0 / (1.0 + dist * dist * 0.28);
    // Light the subject (mid depth); ease off the nearest props (knee, laptop lid).
    float near = smoothstep(0.22, 0.5, vDepth) * (1.0 - 0.6 * smoothstep(0.7, 0.95, vDepth));
    vec3 col = base * 0.94;
    col += base * uCoral * lambert * atten * uLightStrength * near;
    // Soft coral rim on surfaces turning away from camera.
    col += uCoral * pow(1.0 - n.z, 2.0) * 0.22 * near;

    // Feather the rectangle into the page background.
    float fx = smoothstep(0.0, 0.16, vUv.x) * smoothstep(0.0, 0.12, 1.0 - vUv.x);
    float fy = smoothstep(0.0, 0.2, vUv.y) * smoothstep(0.0, 0.1, 1.0 - vUv.y);
    vec2 c = (vUv - vec2(0.55, 0.55)) * vec2(1.0, 1.1);
    float vignette = 1.0 - smoothstep(0.42, 0.78, length(c));
    float alpha = fx * fy * mix(1.0, vignette, 0.65) * smoothstep(0.0, 0.35, uReveal);

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export function PhotoAvatar(props: React.ComponentProps<"group">) {
  const [map, depth] = useTexture([SRC.color, SRC.depth], ([c, d]) => {
    c.colorSpace = THREE.SRGBColorSpace;
    c.anisotropy = 4;
    d.colorSpace = THREE.NoColorSpace;
    d.generateMipmaps = false;
    d.minFilter = THREE.LinearFilter;
  });
  const size = useThree((s) => s.size);
  const mesh = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const material = useRef<THREE.ShaderMaterial>(null);

  // Fewer vertices on small screens.
  const segments = size.width < 768 ? [120, 110] : [220, 200];
  const geometry = useMemo(
    () => new THREE.PlaneGeometry(WIDTH, HEIGHT, segments[0], segments[1]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [segments[0]],
  );

  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uDepth: { value: depth },
      uTexel: { value: new THREE.Vector2(1 / 512, 1 / 468) },
      uSize: { value: new THREE.Vector2(WIDTH, HEIGHT) },
      uDepthScale: { value: 1.25 },
      uReveal: { value: 0 },
      uTime: { value: 0 },
      uLight: { value: new THREE.Vector3(0.6, 0.9, 1.8) },
      uLightStrength: { value: 0.95 },
      uCoral: { value: new THREE.Color(color.coral) },
    }),
    [map, depth],
  );

  const lightTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const u = material.current?.uniforms;
    if (!u) return;
    const t = state.clock.elapsedTime;
    const damp = THREE.MathUtils.damp;
    const { pointer } = state;

    u.uTime.value = t;

    // Unfold from flat → 3D once the intro loader is gone.
    const revealed = !document.documentElement.classList.contains("is-loading");
    u.uReveal.value = damp(u.uReveal.value, revealed ? 1 : 0.15, 1.8, dt);

    // Light follows the cursor, with a gentle idle drift.
    lightTarget.set(
      pointer.x * WIDTH * 0.55 + Math.sin(t * 0.6) * 0.25,
      pointer.y * HEIGHT * 0.45 + 0.35 + Math.cos(t * 0.5) * 0.15,
      1.9,
    );
    (u.uLight.value as THREE.Vector3).lerp(lightTarget, 1 - Math.exp(-4 * dt));

    // Tilt toward the cursor → parallax across the depth layers.
    if (mesh.current) {
      mesh.current.rotation.y = damp(mesh.current.rotation.y, pointer.x * 0.16, 3.5, dt);
      mesh.current.rotation.x = damp(mesh.current.rotation.x, -pointer.y * 0.08, 3.5, dt);
    }
    // Slow float.
    if (group.current) group.current.position.y = Math.sin(t * 0.8) * 0.03;
  });

  return (
    <group {...props}>
      <group ref={group}>
        <mesh ref={mesh} geometry={geometry}>
          <shaderMaterial
            ref={material}
            vertexShader={vertex}
            fragmentShader={fragment}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

useTexture.preload([SRC.color, SRC.depth]);
