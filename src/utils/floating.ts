// Helpers for floating layers. Bits UI places mica's own layers; these
// are for the theme they carry and for layers an app builds itself.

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

/**
 * Attachment: move the element to the end of <body> while it is mounted,
 * so no parent's overflow, transform or filter can clip it.
 */
export function portal(node: HTMLElement): () => void {
  document.body.appendChild(node);
  return () => node.remove();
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
      keepKey(event);
    };
    node.addEventListener("keydown", listener);
    return () => node.removeEventListener("keydown", listener);
  };
}

/**
 * The rule `containKeys` applies, for a layer's own `onkeydown`: keep the key
 * from reaching the app's shortcuts on document or window, unless it is a
 * chord with Cmd, Ctrl or Alt. mica's layers call it from their handler
 * rather than attach `containKeys`, because a native listener that stops a
 * key would also hide it from Svelte's delegated handlers, Bits UI's among
 * them.
 */
export function keepKey(event: KeyboardEvent): void {
  if (!event.metaKey && !event.ctrlKey && !event.altKey) {
    event.stopPropagation();
  }
}
