import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

// The gallery of every mica component: ./dev.sh serves it.
export default defineConfig({
  plugins: [svelte({ configFile: "../svelte.config.js" })],
  base: "./",
  // ./dev.sh sets MICA_POLL when the repo sits on a Windows drive under WSL,
  // where file change events don't reach the container.
  server: process.env.MICA_POLL
    ? { watch: { usePolling: true, interval: 300 } }
    : undefined,
});
