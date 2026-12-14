import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { micaProps } from "./docs/plugin.ts";

// The docs site, with every mica component: ./dev.sh serves it.
export default defineConfig({
  plugins: [svelte({ configFile: "../svelte.config.js" }), micaProps()],
  base: "./",
  // ./dev.sh sets MICA_POLL when the repo sits on a Windows drive under WSL,
  // where file change events don't reach the container.
  server: process.env.MICA_POLL
    ? { watch: { usePolling: true, interval: 300 } }
    : undefined,
});
