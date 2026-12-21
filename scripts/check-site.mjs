// Opens the built docs site (demo/dist, after `npm run build`) in Chromium
// and checks that light and dark really draw as light and dark: each pane of
// "Both", and whole pages in Light and Dark, at desktop and phone widths.
// It also checks that the App frame demo keeps its page in view, in every
// theme and width, since a frame that squeezes its page away is easy to miss.
// Unit tests run on source CSS, so they can't see what a build step does to
// it (Vite's Lightning CSS turns light-dark() into variables). Run by
// `npm run verify`.
import { createReadStream, existsSync, statSync } from "node:fs";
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

const browser = await chromium.launch();
const failures = [];
for (const size of widths) {
  const page = await browser.newPage({ viewport: size });
  for (const path of pages) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.waitForSelector(".pane");
    const panes = await page.$$eval(".pane", (els) =>
      els.map((el) => ({
        theme: el.dataset.theme,
        bg: getComputedStyle(el).backgroundColor,
        text: getComputedStyle(el).color,
      })),
    );
    for (const pane of panes) {
      const bg = luminance(pane.bg);
      const text = luminance(pane.text);
      const ok =
        pane.theme === "dark" ? bg < 0.1 && text > 0.4 : bg > 0.6 && text < 0.2;
      if (!ok)
        failures.push(
          `${size.name} ${path} both, ${pane.theme} pane: ${pane.bg} / ${pane.text}`,
        );
    }
    for (const theme of ["light", "dark"]) {
      await page.goto(`${base}${path}?theme=${theme}`, {
        waitUntil: "networkidle",
      });
      await page.waitForSelector(".pane");
      const bg = luminance(
        await page.$eval(".pane", (el) => getComputedStyle(el).backgroundColor),
      );
      if (theme === "dark" ? bg >= 0.1 : bg <= 0.6)
        failures.push(
          `${size.name} ${path} ${theme}: pane background luminance ${bg.toFixed(2)}`,
        );
    }
  }
  for (const theme of ["", "?theme=light", "?theme=dark"]) {
    await page.goto(`${base}/layout/app-frame/${theme}`, {
      waitUntil: "networkidle",
    });
    await page.waitForSelector(".mica-frame .page");
    const shown = await page.$$eval(".mica-frame", (frames) =>
      frames.map((frame) => ({
        frame: Math.round(frame.getBoundingClientRect().width),
        page: Math.round(
          frame.querySelector(".page")?.getBoundingClientRect().width ?? 0,
        ),
        sheet: document.querySelector(".mica-sheet, [role=dialog]") !== null,
      })),
    );
    for (const { frame, page: width, sheet } of shown) {
      // The page keeps 20rem, or the whole frame when it is narrower.
      if (width < Math.min(300, frame - 24))
        failures.push(
          `${size.name} app frame${theme || " both"}: page ${width}px in a ${frame}px frame`,
        );
      if (sheet)
        failures.push(
          `${size.name} app frame${theme || " both"}: a sheet is open on load`,
        );
    }
  }
  await page.close();
}
await browser.close();
server.close();

if (failures.length) {
  console.error(
    `The built site failed its checks:\n  ${failures.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(
  `Site: ${pages.length} pages in Both, Light and Dark, and the App frame page, at laptop, wide and phone widths, all right.`,
);
