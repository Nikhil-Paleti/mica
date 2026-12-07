import { topModal } from "./modal";

// Helpers for floating layers (selects, menus, popovers): place them next
// to an anchor, keep them there, and render them at the top of the page so
// no parent's overflow, transform or filter can clip them.

export type Side = "bottom" | "top";
export type Align = "start" | "end";

export interface Box {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface PlaceOptions {
  /** Space between anchor and layer. */
  gap?: number;
  /** Space kept from the viewport edges. */
  margin?: number;
  /** Line up the layer's left edge (start) or right edge (end) with the anchor. */
  align?: Align;
}

export interface Placement {
  top: number;
  left: number;
  side: Side;
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

/** Where to put a layer of `size` next to `anchor` inside `viewport`. */
export function place(
  anchor: Box,
  size: Size,
  viewport: Size,
  { gap = 4, margin = 8, align = "start" }: PlaceOptions = {},
): Placement {
  const below = viewport.height - anchor.bottom - gap - margin;
  const above = anchor.top - gap - margin;
  const side: Side = size.height <= below || below >= above ? "bottom" : "top";

  const top = clamp(
    side === "bottom" ? anchor.bottom + gap : anchor.top - gap - size.height,
    margin,
    viewport.height - margin - size.height,
  );
  const left = clamp(
    align === "start" ? anchor.left : anchor.right - size.width,
    margin,
    viewport.width - margin - size.width,
  );
  return { top, left, side };
}

export interface FollowOptions extends PlaceOptions {
  /** Make the layer at least as wide as the anchor. */
  matchWidth?: boolean;
}

/**
 * Position a fixed `layer` next to `anchor` now and whenever the page
 * scrolls, resizes or either element changes size. Returns a cleanup.
 */
export function follow(
  anchor: HTMLElement,
  layer: HTMLElement,
  options: FollowOptions = {},
): () => void {
  const update = () => {
    const box = anchor.getBoundingClientRect();
    if (options.matchWidth) layer.style.minWidth = `${box.width}px`;
    const own = layer.getBoundingClientRect();
    const spot = place(
      box,
      { width: own.width, height: own.height },
      { width: window.innerWidth, height: window.innerHeight },
      options,
    );
    layer.style.top = `${spot.top}px`;
    layer.style.left = `${spot.left}px`;
    layer.dataset.side = spot.side;
  };

  update();
  window.addEventListener("scroll", update, { capture: true, passive: true });
  window.addEventListener("resize", update);
  const observer =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
  observer?.observe(anchor);
  observer?.observe(layer);

  return () => {
    window.removeEventListener("scroll", update, { capture: true });
    window.removeEventListener("resize", update);
    observer?.disconnect();
  };
}

/**
 * Attachment: move the element to the end of <body> while it is mounted,
 * or into the open modal dialog, which sits above everything else on the
 * page and makes the rest of the page inert.
 */
/**
 * Where a floating layer goes: inside the topmost open modal dialog, which
 * sits in the browser's top layer, so the layer shows above it; otherwise
 * the body. For Bits UI's `Portal to`. Undefined outside a browser.
 */
export function layerRoot(): HTMLElement | undefined {
  if (typeof document === "undefined") return undefined;
  return topModal() ?? document.body;
}

/**
 * The `data-theme` of the part of the page that has focus (or of `from`),
 * so a layer portalled to the body keeps the theme of a section that
 * overrides it.
 */
export function themeHere(from?: Element | null): string | undefined {
  if (typeof document === "undefined") return undefined;
  const at = (from ?? document.activeElement)?.closest("[data-theme]");
  return at && at !== document.documentElement
    ? (at.getAttribute("data-theme") ?? undefined)
    : undefined;
}

export function portal(node: HTMLElement): () => void {
  (topModal() ?? document.body).appendChild(node);
  return () => node.remove();
}

/** Call `handler` on a pointer press outside every element `inside` returns. */
export function onPressOutside(
  inside: () => Array<Element | null | undefined>,
  handler: (event: PointerEvent) => void,
): () => void {
  const listener = (event: PointerEvent) => {
    const target = event.target as Node | null;
    if (target && inside().some((el) => el?.contains(target))) return;
    handler(event);
  };
  document.addEventListener("pointerdown", listener, true);
  return () => document.removeEventListener("pointerdown", listener, true);
}

/**
 * Attachment for an open layer: run `handler` on every key pressed inside
 * it, then keep the key from reaching the app's own shortcuts on document
 * or window. Chords with Cmd, Ctrl or Alt still pass, so app commands like
 * Cmd+K keep working while a menu is open.
 */
export function containKeys(handler: (event: KeyboardEvent) => void) {
  return (node: HTMLElement): (() => void) => {
    const listener = (event: KeyboardEvent) => {
      handler(event);
      if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        event.stopPropagation();
      }
    };
    node.addEventListener("keydown", listener);
    return () => node.removeEventListener("keydown", listener);
  };
}
