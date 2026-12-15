// The README's showcase pictures: demo/showcase.html in light and dark,
// written to .github/assets/showcase-light.png and showcase-dark.png.
//   ./dev.sh readme
// Runs inside the dev image, which carries Chromium.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const out = ".github/assets";
const server = await createServer({
  root: "demo",
  configFile: "demo/vite.config.ts",
  logLevel: "error",
  server: { port: 0, host: "127.0.0.1" },
});
await server.listen();
const base = server.resolvedUrls.local[0];

const browser = await chromium.launch();
await mkdir(out, { recursive: true });
const errors = [];
try {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 2,
      colorScheme: theme,
    });
    page.on("pageerror", (error) => errors.push(`${theme}: ${error.message}`));
    await page.goto(`${base}showcase.html?theme=${theme}`);
    await page.locator(".window").waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Open the Switcher's menu, to show a floating layer.
    await page.locator(".mica-switcher").click();
    await page.getByRole("menu").waitFor();
    await page.waitForTimeout(300);
    // The window and a margin around it, on a transparent background.
    const box = await page.locator(".window").boundingBox();
    const margin = 32;
    await page.screenshot({
      path: `${out}/showcase-${theme}.png`,
      animations: "disabled",
      omitBackground: true,
      clip: {
        x: box.x - margin,
        y: box.y - margin,
        width: box.width + margin * 2,
        height: box.height + margin * 2,
      },
    });
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`showcase-light.png and showcase-dark.png in ${out}/`);
