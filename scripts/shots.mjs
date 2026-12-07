// Screenshots of the gallery, for checking components by eye.
//   ./dev.sh shots              every component
//   ./dev.sh shots select menu  just these (ids from demo/gallery/registry.ts)
// Writes shots/<id>-light.png, -dark.png (desktop) and -phone.png (both
// themes at 375px). Runs inside the dev image, which carries Chromium.
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const registry = await readFile("demo/gallery/registry.ts", "utf8");
const all = [...registry.matchAll(/e\("([a-z-]+)"/g)].map((m) => m[1]);
const wanted = process.argv.slice(2);
const unknown = wanted.filter((id) => !all.includes(id));
if (unknown.length) {
  console.error(`unknown: ${unknown.join(", ")}\nknown: ${all.join(", ")}`);
  process.exit(1);
}
const ids = wanted.length ? wanted : all;

const server = await createServer({
  root: "demo",
  configFile: "demo/vite.config.ts",
  logLevel: "error",
  server: { port: 0, host: "127.0.0.1" },
});
await server.listen();
const base = server.resolvedUrls.local[0];

const modes = [
  {
    name: "light",
    query: "theme=light",
    viewport: { width: 1280, height: 800 },
  },
  { name: "dark", query: "theme=dark", viewport: { width: 1280, height: 800 } },
  { name: "phone", query: "w=phone", viewport: { width: 390, height: 844 } },
];

const browser = await chromium.launch();
await mkdir("shots", { recursive: true });
const errors = [];
const overflow = [];
try {
  for (const mode of modes) {
    const page = await browser.newPage({
      viewport: mode.viewport,
      deviceScaleFactor: 2,
    });
    page.on("pageerror", (error) =>
      errors.push(`${mode.name}: ${error.message}`),
    );
    for (const id of ids) {
      await page.goto(`${base}?c=${id}&${mode.query}`);
      const entry = page.locator(`article#${id}`);
      await entry.waitFor();
      // The sticky bar would cover the top of tall entries.
      await page.addStyleTag({
        // Only the gallery's own header: components use .bar too.
        content:
          "body > #app > * > header.bar { position: static !important; }",
      });
      await page.evaluate(() => document.fonts.ready);
      await entry.screenshot({
        path: `shots/${id}-${mode.name}.png`,
        animations: "disabled",
      });
      if (mode.name === "phone") {
        // Anything wider than its 375px pane would scroll sideways on a phone.
        const wide = await entry.evaluate((article) =>
          [...article.querySelectorAll(".pane")].some(
            (pane) => pane.scrollWidth > pane.clientWidth + 1,
          ),
        );
        if (wide) overflow.push(id);
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
console.log(`${ids.length * modes.length} screenshots in shots/`);
if (overflow.length) console.warn(`wider than 375px: ${overflow.join(", ")}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
