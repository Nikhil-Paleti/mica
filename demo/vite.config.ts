import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

// The gallery of every mica component: ./dev.sh serves it.
export default defineConfig({
  plugins: [svelte({ configFile: "../svelte.config.js" })],
  base: "./",
});
