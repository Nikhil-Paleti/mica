// Toasts: short notes about something that just happened, with an optional
// action (Undo). Call toast() from anywhere; render one <Toaster /> per app.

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
