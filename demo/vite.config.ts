import { readFileSync } from "node:fs";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { micaExamples, micaGuides, micaProps } from "./docs/plugin.ts";

// mica's version, read from package.json when the site builds or serves.
const { version } = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

// The docs site, with every mica component: ./dev.sh serves it. Pages have
// their own paths (/inputs/button/), so assets load from the site's root:
// MICA_BASE sets it, e.g. /mica/ on GitHub Pages.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    svelte({ configFile: "../svelte.config.js" }),
    micaProps(),
    micaGuides(),
    micaExamples(),
  ],
  base: process.env.MICA_BASE ?? "/",
  define: { __MICA_VERSION__: JSON.stringify(version) },
  // holiday/v1.js keeps its name in every build: sites load it by address.
  build: isSsrBuild
    ? undefined
    : {
        rollupOptions: {
          input: ["demo/index.html", "demo/holiday/v1.ts"],
          output: {
            entryFileNames: ({ facadeModuleId }) =>
              facadeModuleId?.endsWith("holiday/v1.ts")
                ? "holiday/v1.js"
                : "assets/[name]-[hash].js",
          },
        },
      },
  // ./dev.sh sets MICA_POLL when the repo sits on a Windows drive under WSL,
  // where file change events don't reach the container.
  server: process.env.MICA_POLL
    ? { watch: { usePolling: true, interval: 300 } }
    : undefined,
}));
