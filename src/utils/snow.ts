// mica/utils/snow: light snow behind a page, for websites. One small file turns it
// on or off on every site that calls snow(). Plain DOM, so it needs no Svelte.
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

/**
 * Lets it snow behind the page every year from the week of Black Friday
 * through January 10, by the visitor's clock, while the switch is on: a JSON
 * file with `on`. A switch that can't be read means no snow. Call it once, in
 * the browser.
 */
export async function snow(url = SWITCH): Promise<void> {
  const read = await fetch(url)
    .then((response) => response.json())
    .catch(() => null);
  if (read?.on !== true || !inSeason(new Date())) return;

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
}
