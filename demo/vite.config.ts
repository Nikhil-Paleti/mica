import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

// Playground for mica's components: `npm run dev`.
export default defineConfig({
  plugins: [svelte({ configFile: "../svelte.config.js" })],
  base: "./",
});
