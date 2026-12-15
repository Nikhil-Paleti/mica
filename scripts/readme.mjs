// The README's showcase pictures: demo/showcase.html in light and dark,
// written to .github/assets/showcase-light.png and showcase-dark.png. Then
// the docs site's link preview, demo/public/social.png (1200 by 630): the
// wordmark and a line about mica beside the light showcase.
//   ./dev.sh readme
// Runs inside the dev image, which carries Chromium.
import { mkdir, readFile } from "node:fs/promises";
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
    await page.locator(".sheet").waitFor();
    await page.evaluate(() => document.fonts.ready);
    // Open the menu, to show a floating layer.
    await page.getByRole("button", { name: "Actions" }).click();
    await page.getByRole("menu").waitFor();
    await page.waitForTimeout(300);
    // The sheet, its margin included, on a transparent background.
    await page.locator(".sheet").screenshot({
      path: `${out}/showcase-${theme}.png`,
      animations: "disabled",
      omitBackground: true,
    });
    await page.close();
  }

  // The link preview, drawn in the showcase page so mica's fonts and colors
  // are loaded.
  const data = async (file, type) =>
    `data:${type};base64,${(await readFile(file)).toString("base64")}`;
  const wordmark = await data(".github/wordmark-light.svg", "image/svg+xml");
  const sheet = await data(`${out}/showcase-light.png`, "image/png");
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: "light",
  });
  page.on("pageerror", (error) => errors.push(`social: ${error.message}`));
  await page.goto(`${base}showcase.html?theme=light`);
  await page.locator(".sheet").waitFor();
  await page.evaluate(
    ({ wordmark, sheet }) => {
      document.body.innerHTML = `
        <div style="display: grid; grid-template-columns: 400px 1fr;
          width: 1200px; height: 630px; overflow: hidden;
          background: var(--mica-bg-subtle); color: var(--mica-text);
          font-family: var(--mica-font-sans);">
          <div style="display: grid; align-content: center; gap: 20px;
            padding: 0 0 0 64px;">
            <img src="${wordmark}" alt="" style="height: 48px; width: auto;" />
            <p style="margin: 0; font-size: 30px; line-height: 1.3;
              font-weight: 600; letter-spacing: -0.01em;">
              A quiet, dense design system for Svelte 5
            </p>
            <p style="margin: 0; font-size: 20px; line-height: 1.4;
              color: var(--mica-text-2);">
              Tokens, guidelines and 70+ components on Bits UI
            </p>
          </div>
          <img src="${sheet}" alt=""
            style="width: 1000px; margin: 64px 0 0; align-self: start;" />
        </div>`;
    },
    { wordmark, sheet },
  );
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await mkdir("demo/public", { recursive: true });
  await page.screenshot({ path: "demo/public/social.png" });
  await page.close();
} finally {
  await browser.close();
  await server.close();
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `showcase-light.png and showcase-dark.png in ${out}/, social.png in demo/public/`,
);
