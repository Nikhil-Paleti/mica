import { svelte } from "@sveltejs/vite-plugin-svelte";
import { svelteTesting } from "@testing-library/svelte/vite";
import { configDefaults, defineConfig } from "vitest/config";

// Two projects: the components in a browser-like DOM, and one test that
// renders them on the server, where Svelte must resolve to its server build.
const server = ["src/ssr.test.ts"];

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      {
        plugins: [svelte(), svelteTesting()],
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["src/**/*.test.ts", "demo/**/*.test.ts"],
          exclude: [...configDefaults.exclude, ...server],
          setupFiles: ["src/test-setup.ts"],
          // Its files name each other without extensions, which only Vite reads.
          server: { deps: { inline: ["@material/material-color-utilities"] } },
        },
      },
      {
        plugins: [svelte()],
        test: { name: "server", environment: "node", include: server },
      },
    ],
  },
});
