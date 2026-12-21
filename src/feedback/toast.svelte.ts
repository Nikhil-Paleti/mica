// Toasts: short notes about something that just happened, with an optional
// action (Undo). Call toast() from anywhere; render one <Toaster /> per app.

import { untrack } from "svelte";

export interface ToastAction {
  /** A verb: "Undo", "Retry", "View". */
  label: string;
  run: () => void;
}

export interface ToastOptions {
  /** "problem" stays until dismissed and is read out right away. */
  tone?: "normal" | "problem";
  action?: ToastAction;
  /** Milliseconds before it goes. Default 5000 (8000 with an action); problems stay. 0 stays. */
  duration?: number;
  /** Replace the toast with this id instead of adding another (e.g. "sync"). */
  id?: string;
}

export interface Toast {
  id: string;
  text: string;
  tone: "normal" | "problem";
  action?: ToastAction;
  duration: number;
}

let next = 0;

/** The toasts on screen, oldest first. Read by Toaster. */
export const toasts: Toast[] = $state([]);

/** Show a toast. Returns its id. */
export function toast(text: string, options: ToastOptions = {}): string {
  const tone = options.tone ?? "normal";
  const id = options.id ?? `toast-${++next}`;
  const duration =
    options.duration ?? (tone === "problem" ? 0 : options.action ? 8000 : 5000);
  const item: Toast = { id, text, tone, action: options.action, duration };
  const at = toasts.findIndex((t) => t.id === id);
  if (at >= 0) toasts[at] = item;
  else toasts.push(item);
  // At most three at once; the oldest normal one goes first.
  while (toasts.length > 3) {
    const old = toasts.findIndex((t) => t.tone === "normal");
    toasts.splice(old >= 0 ? old : 0, 1);
  }
  return id;
}

/** Take a toast away. */
export function dismiss(id: string): void {
  const at = toasts.findIndex((t) => t.id === id);
  if (at >= 0) toasts.splice(at, 1);
}

/** Elements the toasts at the bottom keep above. */
const clear: HTMLElement[] = [];
let clearing = $state(0);

/**
 * Attachment for something pinned to the foot of the screen, such as a
 * toolbar or a tab bar: while it shows under where the toasts at the bottom
 * stack, they stack above it. `<div {@attach keepToastsClear}>`.
 */
export function keepToastsClear(element: HTMLElement): () => void {
  // Counted without being read, as an attachment's effect runs this.
  const changed = () => untrack(() => clearing++);
  clear.push(element);
  changed();
  return () => {
    clear.splice(clear.indexOf(element), 1);
    changed();
  };
}

/**
 * How far up from the screen's foot the toasts at the bottom start, in
 * pixels, to clear what `keepToastsClear` marks under them; 0 for nothing.
 * `end`: the stack sits at the right, not the middle.
 */
export function toastClearance(end = false): number {
  void clearing;
  if (typeof window === "undefined") return 0;
  const { innerWidth: width, innerHeight: height } = window;
  // Where the stack sits across: the middle, or the right edge.
  const left = end ? width - 436 : width / 2 - 218;
  const right = end ? width : width / 2 + 218;
  let lift = 0;
  for (const element of clear) {
    const r = element.getBoundingClientRect();
    if (!r.height || r.bottom < height / 2 || r.top > height) continue;
    if (r.right < left || r.left > right) continue;
    lift = Math.max(lift, height - r.top);
  }
  return lift;
}
