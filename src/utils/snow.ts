// mica/utils/snow: light snow over a page, piling up around a few
// characters along the bottom of the window, for websites. One small file turns it
// on or off on every site that calls snow(). Plain DOM, so it needs no Svelte.
import { characters } from "./snow-characters";
import "./snow.css";

/** snow.json at the top of mica's repo. GitHub lets any site read it. */
const SWITCH =
  "https://raw.githubusercontent.com/Nikhil-Paleti/mica/main/snow.json";

/**
 * True from the Monday of Black Friday's week through January 10. A week whose
 * Monday is November 19 or later has the fourth Thursday, Thanksgiving, in it
 * or behind it.
 */
function inSeason(now: Date): boolean {
  const [month, day] = [now.getMonth() + 1, now.getDate()];
  const monday = day - ((now.getDay() + 6) % 7);
  return (
    (month === 11 && monday >= 19) || month === 12 || (month === 1 && day <= 10)
  );
}

/** How deep the snow gets, 0 to 1, at 64 spots across the window: low mounds. */
const FULL = Array.from(
  { length: 64 },
  (_, i) => 0.62 + 0.2 * Math.sin(i / 7 + 0.6) + 0.18 * Math.sin(i / 14 + 3.8),
);

/** True where the page shows text, a picture or a control over `box`. */
function covered(box: DOMRect): boolean {
  const words = document.createRange();
  return [0, 0.25, 0.5, 0.75, 1].some((down) =>
    [0, 0.5, 1].some((across) => {
      const over = document.elementFromPoint(
        box.left + across * box.width,
        box.top + down * box.height,
      );
      if (over?.closest("svg, img, button, input")) return true;
      return [...(over?.childNodes ?? [])].some((node) => {
        if (!(node instanceof Text) || !node.data.trim()) return false;
        words.selectNode(node);
        // Its lines, which can end before the box.
        return [...words.getClientRects()].some(
          (line) =>
            line.right > box.left &&
            line.left < box.right &&
            line.bottom > box.top &&
            line.top < box.bottom,
        );
      });
    }),
  );
}

/**
 * Piles the snow up along the bottom of the window. Each flake that lands
 * lifts it a little around a random spot, less the deeper it is there.
 * The characters stand on it, and duck into it while the page covers them.
 * A mouse that moves through it brushes it aside, and the flakes refill it.
 */
function pile(layer: HTMLElement): void {
  const flakes = layer.childElementCount;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let depths = FULL.map((full) => (still ? full : full * 0.12));
  layer.insertAdjacentHTML("beforeend", characters);
  const drift = document.createElement("div");
  layer.append(drift);
  // Where the pile lies. Measured here, so that the mouse needs no layout work.
  let box: DOMRect;
  const draw = () => {
    const top = depths.map((d, i) => `${(i / 63) * 100}% ${(1 - d) * 100}%`);
    drift.style.clipPath = `polygon(0 100%, ${top}, 100% 100%)`;
    drift.style.setProperty("--deepest", `${Math.max(...depths)}`);
  };
  const settle = () => {
    draw();
    box = drift.getBoundingClientRect();
    for (const who of layer.querySelectorAll("b")) {
      const spot = (part: number) =>
        Math.round(
          ((who.offsetLeft + part * who.offsetWidth) / box.width) * 63,
        );
      // The lowest snow under its feet, so none hangs over a cleared spot.
      const under = depths.slice(spot(0.25), spot(0.75) + 1);
      who.style.setProperty("--depth", `${Math.min(...under)}`);
      who.classList.toggle("down", covered(who.getBoundingClientRect()));
    }
  };
  settle();
  // Ten times a second at most, so scrolling stays light.
  let wait: ReturnType<typeof setTimeout> | undefined;
  const settleSoon = () => {
    wait ??= setTimeout(() => {
      wait = undefined;
      settle();
    }, 100);
  };
  addEventListener("scroll", settleSoon, { passive: true, capture: true });
  addEventListener("resize", settleSoon);
  layer.addEventListener("animationiteration", (event) => {
    if (event.animationName !== "mica-snow-fall") return;
    const x = Math.random();
    (event.target as HTMLElement).style.setProperty("--x", `${x * 100}%`);
    layer.style.removeProperty("--pace");
    depths = depths.map((depth, i) => {
      const near = Math.exp(-((i - x * 63) ** 2) / 18);
      return depth + (5 / flakes) * near * (FULL[i]! - depth);
    });
    settle();
  });
  // Nothing refills a still pile, and a finger is there to scroll or press.
  if (still) return;
  let last: number | undefined;
  const brush = ({ pointerType, clientX: x, clientY: y }: PointerEvent) => {
    const from = last ?? x;
    const spot = Math.round(((x - box.left) / box.width) * 63);
    last = undefined;
    if (pointerType !== "mouse") return;
    if (y < box.bottom - (FULL[spot] ?? 0) * box.height) return;
    last = x;
    depths = depths.map((depth, i) => {
      const at = box.left + (i / 63) * box.width;
      // How far the mouse stayed from here since it last moved.
      const gap = Math.max(Math.min(x, from) - at, at - Math.max(x, from), 0);
      return Math.min(depth, FULL[i]! * (1 - Math.exp(-(gap ** 2) / 2500)));
    });
    layer.style.setProperty("--pace", "0.2s");
    draw();
    settleSoon();
  };
  addEventListener("pointermove", brush, { passive: true, capture: true });
}

/**
 * Lets it snow over the page every year from the week of Black Friday
 * through January 10, by the visitor's clock, while the switch is on: a JSON
 * file with `on`. A switch that can't be read means no snow. Call it once, in
 * the browser.
 */
export async function snow(url = SWITCH): Promise<void> {
  const read = await fetch(url)
    .then((response) => response.json())
    .catch(() => null);
  if (read?.on === true) fall();
}

/** Lets it snow if today is a day for it, whatever the switch says. */
export function fall(): void {
  if (!inSeason(new Date())) return;
  const layer = document.createElement("div");
  layer.className = "mica-snow";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < innerWidth / 20; i++) {
    const flake = document.createElement("i");
    flake.style.setProperty("--x", `${Math.random() * 100}%`);
    // 0 is far away: small, faint and slow. 1 is near.
    flake.style.setProperty("--near", `${Math.random()}`);
    // Part of the way down already, so the page opens with snow in the air.
    flake.style.setProperty("--start", `${Math.random() * -30}s`);
    layer.append(flake);
  }
  document.body.append(layer);
  pile(layer);
}
