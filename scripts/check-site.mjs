// Opens the built docs site (demo/dist, after `npm run build`) in Chromium
// and checks that light and dark really draw as light and dark, at desktop
// and phone widths: whole pages, and a dark area inside a light page (and the
// other way), whose every color must match the same page all in that theme.
// It also checks that the site follows the device's theme until one is picked,
// and that the App frame demo keeps its page in view at every width, since a
// frame that squeezes its page away is easy to miss. On a phone it opens every
// page, and none may scroll sideways or open covered by a dialog or sheet. It
// also drags a row in the Sidebar demo and clicks after it, and a Board card
// onto the middle of another, and picks an accent: the picker's eight swatches
// keep their own colors, and the chosen one is the page's.
// Unit tests run on source CSS, so they can't see what a build step does to
// it (Vite's Lightning CSS turns light-dark() into variables). Run by
// `npm run verify`.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { chromium } from "playwright-core";

const dist = "demo/dist";
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};
const server = createServer((req, res) => {
  let path = join(
    dist,
    decodeURIComponent(new URL(req.url, "http://x").pathname),
  );
  if (existsSync(path) && statSync(path).isDirectory())
    path = join(path, "index.html");
  if (!existsSync(path)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {
    "content-type": types[extname(path)] ?? "application/octet-stream",
  });
  createReadStream(path).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}`;

const pages = [
  "/inputs/button/",
  "/lists/list-row/",
  "/navigation/sidebar/",
  "/datetime/time-grid/",
  "/overlays/dialog/",
];
const widths = [
  { name: "laptop", width: 1280, height: 800 },
  { name: "wide", width: 1920, height: 1080 },
  { name: "phone", width: 390, height: 844 },
];

// Relative luminance of a computed rgb()/color() background.
const luminance = (color) => {
  const [r, g, b] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  const scale = color.startsWith("color(") ? 1 : 255;
  const lin = (c) => {
    const v = c / scale;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};

// The colors of the demo and everything in it, after giving it a theme.
const colors = (demo, theme) => {
  if (theme) demo.dataset.theme = theme;
  demo.style.background = "var(--mica-surface)";
  demo.style.color = "var(--mica-on-surface)";
  return [demo, ...demo.querySelectorAll("*")].map((el) => {
    const { color, backgroundColor, borderColor, fill } = getComputedStyle(el);
    return `${backgroundColor} / ${color} / ${borderColor} / ${fill}`;
  });
};

const browser = await chromium.launch();
const failures = [];
for (const size of widths) {
  const page = await browser.newPage({
    viewport: size,
    reducedMotion: "reduce",
  });
  for (const path of pages) {
    const whole = {};
    const nested = {};
    for (const [theme, other] of [
      ["light", "dark"],
      ["dark", "light"],
    ]) {
      await page.goto(`${base}${path}?theme=${theme}`, {
        waitUntil: "networkidle",
      });
      whole[theme] = await page.$eval("article", colors);
      nested[other] = await page.$eval("article", colors, other);
    }
    for (const theme of ["light", "dark"]) {
      const at = `${size.name} ${path} ${theme}`;
      const [bg, text] = whole[theme][0].split(" / ").map(luminance);
      if (
        theme === "dark" ? bg >= 0.1 || text <= 0.4 : bg <= 0.6 || text >= 0.2
      )
        failures.push(`${at}: ${whole[theme][0]}`);
      const wrong = whole[theme].findIndex((c, i) => c !== nested[theme][i]);
      if (wrong >= 0)
        failures.push(
          `${at} area in a page of the other theme: ${nested[theme][wrong]}, not ${whole[theme][wrong]}`,
        );
    }
  }
  await page.goto(`${base}/layout/app-frame/`, { waitUntil: "networkidle" });
  const frame = await page.$eval(".mica-frame", (el) => ({
    width: el.clientWidth,
    page: el.querySelector(".page")?.clientWidth ?? 0,
    sidebar: el.querySelector(".mica-sidebar") !== null,
    sheet: document.querySelector(".mica-sheet, [role=dialog]") !== null,
  }));
  const at = `${size.name} app frame, ${frame.width}px`;
  // The page keeps 20rem, or the whole frame when it is narrower.
  if (frame.page < Math.min(300, frame.width - 24))
    failures.push(`${at}: its page is ${frame.page}px`);
  if (frame.sidebar !== (size.name !== "phone"))
    failures.push(`${at}: ${frame.sidebar ? "a" : "no"} sidebar`);
  if (frame.sheet) failures.push(`${at}: a sheet is open on load`);
  await page.close();
}

// Every page on the narrowest phone, a few at a time.
const all = [
  ...readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(
    /<loc>https:\/\/[^/]+(.*?)<\/loc>/g,
  ),
].map(([, path]) => path);
if (all.length < 90) failures.push(`the sitemap lists ${all.length} pages`);
const phone = await browser.newContext({
  viewport: { width: 320, height: 568 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});
const queue = [...all];
const visit = async () => {
  const page = await phone.newPage();
  for (let path = queue.pop(); path; path = queue.pop()) {
    await page.goto(`${base}${path}`);
    await page.evaluate(() => document.fonts.ready);
    const { wide, covered } = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth,
      covered: document.querySelector("[role$=dialog]") !== null,
    }));
    if (wide > 320)
      failures.push(`phone ${path}: scrolls sideways, ${wide}px wide`);
    if (covered) failures.push(`phone ${path}: opens under a dialog or sheet`);
  }
};
await Promise.all(Array.from({ length: 6 }, visit));

// A field low on a scrolled page: its calendar opens beside it, on screen.
const date = await phone.newPage();
await date.goto(`${base}/datetime/date-field/`);
const field = date.locator("article .mica-date-field-trigger").first();
await field.evaluate((el) => el.scrollIntoView({ block: "start" }));
await field.click();
const calendar = await date.locator(".mica-date-field-layer").boundingBox();
if (!calendar || calendar.y < 0 || calendar.y + calendar.height > 568)
  failures.push(
    `phone calendar: opens off the screen, ${JSON.stringify(calendar)}`,
  );
await phone.close();

// A row dropped on a Sidebar item goes there, and the next click still works.
const drag = await browser.newPage({ viewport: widths[0] });
await drag.goto(`${base}/navigation/sidebar/`);
const demo = drag.locator("article .mica-sidebar");
const nav = (name) => demo.getByRole("button", { name, exact: true });
const middle = async (item) => {
  await item.scrollIntoViewIfNeeded();
  const box = await item.boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const dragOnto = async (item, target) => {
  await middle(target);
  await drag.mouse.move(...(await middle(item)));
  await drag.mouse.down();
  await drag.mouse.move(...(await middle(target)), { steps: 8 });
  await drag.mouse.up();
};
await dragOnto(nav("Beta launch"), nav("Mobile app"));
if (!(await demo.getByRole("button", { name: "Items in Mobile app" }).count()))
  failures.push("sidebar: a row dropped on an item did not go there");
await nav("Projects").click();
if (!(await demo.locator(".mica-nav-section-link[aria-current]").count()))
  failures.push("sidebar: the first click after a drop does nothing");

// A card dropped on the exact middle of one in the next column goes there.
await drag.goto(`${base}/lists/board/`);
const cards = (column) =>
  drag.locator("article .mica-board-cards").nth(column).locator("[data-card]");
const id = await cards(0).first().getAttribute("data-card");
await dragOnto(cards(0).first(), cards(1).first());
if (
  !(await cards(1)
    .and(drag.locator(`[data-card="${id}"]`))
    .count())
)
  failures.push("board: a card dropped on the middle of another stays put");
await drag.close();

// An accent colors the whole page, and an area in the other theme too.
const tint = await browser.newPage({ reducedMotion: "reduce" });
const tinted = {};
for (const [theme, other] of [
  ["light", "dark"],
  ["dark", "light"],
]) {
  await tint.goto(`${base}/foundations/accents/?theme=${theme}`, {
    waitUntil: "networkidle",
  });
  const plain = await tint.$eval("article", colors);
  await tint.getByRole("radio", { name: "Violet" }).click();
  await tint.mouse.move(0, 0);
  tinted[theme] = await tint.$eval("article", colors);
  if (plain.join() === tinted[theme].join())
    failures.push(`accents: Violet changes nothing in ${theme}`);
  const swatches = await tint.$$eval(".mica-accent-picker-swatch", (all) =>
    all.map((swatch) => getComputedStyle(swatch).backgroundColor),
  );
  const primary = await tint
    .locator("article .mica-button.primary")
    .evaluate((button) => getComputedStyle(button).backgroundColor);
  if (new Set(swatches).size !== 8 || swatches[1] !== primary)
    failures.push(`accents: the ${theme} swatches are ${swatches.join(", ")}`);
  tinted[`${other} inside`] = await tint.$eval("article", colors, other);
}
for (const theme of ["light", "dark"])
  if (tinted[theme].join() !== tinted[`${theme} inside`].join())
    failures.push(`accents: a ${theme} area does not take the page's accent`);
await tint.close();

const page = await browser.newPage({ colorScheme: "dark" });
const expectTheme = async (when, theme) => {
  const bg = await page.evaluate(
    () => getComputedStyle(document.body).backgroundColor,
  );
  if (luminance(bg) > 0.5 !== (theme === "light"))
    failures.push(`${when}: the page is not ${theme}`);
};
const open = (path) =>
  page.goto(`${base}${path}`, { waitUntil: "networkidle" });
await open("/");
await expectTheme("a dark device", "dark");
await page.emulateMedia({ colorScheme: "light" });
await expectTheme("a device turned light", "light");
await page.getByRole("radio", { name: "Dark" }).click();
await expectTheme("Dark picked", "dark");
await open("/inputs/button/");
await expectTheme("the next page after Dark picked", "dark");
await open("/inputs/button/?theme=light");
await expectTheme("a ?theme=light link", "light");
// Sites and apps load this file by its address, so it must stay there.
if (!(await page.request.get(`${base}/holiday/v1.js`)).ok())
  failures.push("holiday/v1.js is missing");
await browser.close();
server.close();

if (failures.length) {
  console.error(
    `The built site failed its checks:\n  ${failures.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(
  `Site: ${pages.length} pages in light, dark and one inside the other, the App frame page, at laptop, wide and phone widths, all ${all.length} pages on a phone, and the theme switch, all right.`,
);
