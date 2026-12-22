/**
 * Attachment for a layer fixed to the screen: keeps it clear of a phone's
 * on-screen keyboard. The keyboard covers the page without changing its
 * size, so CSS can't see it (`100dvh` stays the whole screen). This sets how
 * much of the screen is taken above and below on the layer, as
 * `--screen-top` and `--screen-bottom`, both 0px with no keyboard.
 */
export function aboveKeyboard(layer: HTMLElement) {
  const view = window.visualViewport;
  if (!view) return;
  const fit = () => {
    // Zooming in by hand makes the view smaller too: that isn't a keyboard.
    const taken = view.scale > 1.01 ? 0 : window.innerHeight - view.height;
    const top = taken > 1 ? view.offsetTop : 0;
    layer.style.setProperty("--screen-top", `${top}px`);
    layer.style.setProperty("--screen-bottom", `${Math.max(0, taken - top)}px`);
  };
  const resize = () => {
    fit();
    // The field being typed in may have left the part that still shows.
    const field = document.activeElement;
    if (layer.contains(field)) field?.scrollIntoView({ block: "nearest" });
  };
  fit();
  view.addEventListener("resize", resize);
  view.addEventListener("scroll", fit);
  return () => {
    view.removeEventListener("resize", resize);
    view.removeEventListener("scroll", fit);
  };
}
