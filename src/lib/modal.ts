// Keeping an open modal's keys away from app shortcuts.
//
// A dialog lives inside the app, and the app's own key handlers on elements
// inside it (Svelte delegates them to the app root) must keep working. So
// the dialog can't stop keys where they start. Instead mica adds one
// keydown listener to `document` when it is imported, before the app adds
// its own, and stops keys there that came from inside an open modal. The
// app root has already seen them by then; listeners on document and window
// that the app added later have not.

/** Attribute that marks an element whose keys stay away from app shortcuts. */
export const MODAL_ATTR = "data-mica-modal";

function guard(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target instanceof Element && target.closest(`[${MODAL_ATTR}]`)) {
    event.stopImmediatePropagation();
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("keydown", guard);
}

/** The open modal dialog on top, if any: floating layers render inside it. */
export function topModal(): HTMLElement | null {
  const open = document.querySelectorAll<HTMLElement>(
    `dialog[open][${MODAL_ATTR}]`,
  );
  return open[open.length - 1] ?? null;
}
