/**
 * Tiny mutable store shared between DOM (GSAP/ScrollTrigger) and the
 * WebGL scene (useFrame) — avoids React re-renders on every scroll tick.
 */
export const sceneState = {
  /** 0 → 1 as the hero scrolls out of view. */
  heroProgress: 0,
};

/** Fired by the 3D hero scene once its first frame is rendered. */
export const SCENE_READY_EVENT = "tc:scene-ready";
