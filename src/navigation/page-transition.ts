import { tick } from "svelte";
import { reducedMotion } from "../utils/motion.svelte";
import { scrollerOf } from "../utils/scroller";

/**
 * How one page follows another, in Material's terms. `forward` and
 * `backward`: a level in or out, such as a list and its item, a short slide
 * and a fade. `next` and `previous`: pages side by side, a full slide.
 * `expand` and `collapse`: a card grows into the page and shrinks back.
 */
export type PageTransition =
  "forward" | "backward" | "next" | "previous" | "expand" | "collapse";

export interface PageTransitionOptions {
  /**
   * The row or card the page opens from. Called before and after the change,
   * so look it up afresh: `() => document.getElementById("note-7")`. Going
   * back puts the focus on it; `expand` and `collapse` grow out of it.
   */
  item?: () => Element | null | undefined;
}

const NAME = "mica-page";

/** How far each address was scrolled when a page opened from it. */
const scrolled = new Map<string, number[]>();

/** The one element that has the name now, and the call that gave it. */
let named: HTMLElement | undefined;
let latest = 0;

function name(el?: Element) {
  if (named) named.style.viewTransitionName = "";
  named = el as HTMLElement | undefined;
  if (named) named.style.viewTransitionName = NAME;
}

/** The part of the app that changes: `data-mica-page`, else all of it. */
const area = () =>
  document.querySelector<HTMLElement>("[data-mica-page]") ??
  document.documentElement;

/** `el`, unless there is none or it is off the screen. */
function onScreen(el?: Element | null) {
  const box = el?.getBoundingClientRect();
  return box?.width &&
    box.bottom > 0 &&
    box.right > 0 &&
    box.top < innerHeight &&
    box.left < innerWidth
    ? el!
    : undefined;
}

/** The color behind `el`: its own, or the first one under it. */
function ground(el: Element | null): string {
  if (!el) return "var(--mica-surface)";
  const color = getComputedStyle(el).backgroundColor;
  return /^(transparent|rgba\(.*, 0\))$/.test(color)
    ? ground(el.parentElement)
    : color;
}

/** Focus on the way back: the row or card's own link or button. */
function focusItem(item: Element) {
  const open = "a[href], button, [tabindex]";
  const target = item.matches(open)
    ? item
    : (item.querySelector(".mica-row-open-text, .mica-card-open") ??
      item.querySelector(open));
  (target as HTMLElement | null)?.focus({ preventScroll: true });
}

/** Focus on a new page: its autofocus field, else its title, so it is read out. */
function focusPage(page: HTMLElement) {
  const field = page.querySelector<HTMLElement>("[autofocus]");
  const target = field ?? page.querySelector("h1") ?? page;
  if (!field && !target.hasAttribute("tabindex")) {
    target.tabIndex = -1;
    target.style.outline = "none";
  }
  target.focus({ preventScroll: true });
}

/**
 * Changes the page with one of Material's transitions. `change` is whatever
 * shows the other page, in any router or none; it may be async, but the
 * screen holds still until it is done, so load first.
 *
 * ```ts
 * pageTransition("forward", () => (openId = id));
 * pageTransition("backward", () => (openId = undefined), {
 *   item: () => document.getElementById(id),
 * });
 * ```
 *
 * Put `data-mica-page` on the element whose content changes, so the rest (a
 * sidebar) stays still. A new page starts at its top with the focus on its
 * title; going back restores the scroll and the focus. A second call ends
 * the first at once. With reduced motion it is a fade, and in a browser
 * without view transitions a plain change. The motion is in `mica/base.css`.
 * Resolves once the new page has settled.
 */
export async function pageTransition(
  kind: PageTransition,
  change: () => unknown,
  { item }: PageTransitionOptions = {},
): Promise<void> {
  const root = document.documentElement;
  const run = ++latest;
  const back = kind === "backward" || kind === "collapse";
  const grows = kind === "expand" || kind === "collapse";

  if (kind === "forward" || kind === "expand") {
    const at = scrollerOf(item?.() ?? area()).scrollTop;
    scrolled.set(location.href, [...(scrolled.get(location.href) ?? []), at]);
  }

  /** Shows the other page, scrolled and focused, and returns its item. */
  async function show() {
    await change();
    await tick();
    const page = area();
    const from = back ? item?.() : undefined;
    const scroller = scrollerOf(from ?? page);
    const top = back ? scrolled.get(location.href)?.pop() : 0;
    if (top !== undefined) scroller.scrollTop = top;
    from?.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (from) focusItem(from);
    const lost =
      !document.activeElement || document.activeElement.matches("body");
    if (kind === "forward" || kind === "expand" || lost) focusPage(page);
    // Headers that follow the scroll catch up before the page is drawn.
    scroller.dispatchEvent(new Event("scroll", { bubbles: true }));
    await tick();
    return from;
  }

  // On an iPhone, a swipe from the edge has already moved the page.
  const swiped = (window.event as PopStateEvent | undefined)
    ?.hasUAVisualTransition;
  if (!document.startViewTransition || swiped) {
    await show();
    return;
  }

  const still = reducedMotion();
  const set = (key: string, value: string) =>
    root.style.setProperty(`--mica-page-${key}`, value);
  const motion = (grown: unknown) => {
    const slide = { expand: "forward", collapse: "backward" };
    root.dataset.micaTransition = still
      ? "fade"
      : grows && !grown
        ? slide[kind as "expand" | "collapse"]
        : kind;
  };

  const opening = kind === "expand" && !still ? onScreen(item?.()) : undefined;
  const before = opening ?? area();
  const { top } = before.getBoundingClientRect();
  set("from-radius", getComputedStyle(before).borderRadius);
  name(before);
  motion(opening);

  const transition = document.startViewTransition(async () => {
    const from = await show();
    const closing = kind === "collapse" && !still ? onScreen(from) : undefined;
    const after = closing ?? area();
    // What kept its place, such as a header, doesn't move on its own too.
    for (const animation of area().getAnimations({ subtree: true }))
      if (animation instanceof CSSTransition) animation.finish();
    set("to-radius", getComputedStyle(after).borderRadius);
    set("ground", ground(closing ? before : after));
    // A page that scrolls with the window starts from where it was.
    const moved = after === root ? 0 : top - after.getBoundingClientRect().top;
    set("shift", `${moved}px`);
    name(after);
    motion(opening ?? closing);
  });
  // Both reject when a second call ends this one; only `change` failing counts.
  transition.ready.catch(() => {});
  transition.updateCallbackDone.catch(() => {});
  try {
    await transition.finished;
  } finally {
    if (run === latest) {
      name();
      delete root.dataset.micaTransition;
      for (const key of ["from-radius", "to-radius", "ground", "shift"])
        root.style.removeProperty(`--mica-page-${key}`);
    }
  }
}
