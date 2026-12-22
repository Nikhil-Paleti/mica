// Script transitions that follow the system's reduced-motion setting. CSS
// motion in mica already does, through the duration tokens; Svelte's
// transitions and Sortable's animation run in script, so they ask here.

import { createSubscriber } from "svelte/reactivity";
import type { TransitionConfig } from "svelte/transition";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = createSubscriber((update) => {
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", update);
  return () => list.removeEventListener("change", update);
});

/**
 * True while the person has asked their system for less motion. Reactive in
 * effects and templates; false on the server and where matchMedia is missing.
 */
export function reducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  subscribe();
  return window.matchMedia(QUERY).matches;
}

/**
 * `ms`, or 0 while reduced motion is asked for. For things that move or
 * repeat; what arrives or leaves still fades, through `motionSafe`.
 */
export function motionDuration(ms: number): number {
  return reducedMotion() ? 0 : ms;
}

type Transition<P> = (
  node: Element,
  params: P,
  options: { direction: "in" | "out" | "both" },
) => TransitionConfig | (() => TransitionConfig);

/** How long that fade takes: --mica-reduced-fade. */
const FADE = 100;

/**
 * A Svelte transition that is a short fade while reduced motion is asked for.
 * Svelte needs a name for it: `const flyIn = motionSafe(fly)`, then
 * `transition:flyIn={{ y: 8 }}`.
 */
export function motionSafe<P extends { duration?: number } | undefined>(
  transition: Transition<P>,
): Transition<P> {
  return (node, params, options) =>
    reducedMotion()
      ? {
          duration: Math.min(params?.duration ?? FADE, FADE),
          css: (t) => `opacity: ${t}`,
        }
      : transition(node, params, options);
}
