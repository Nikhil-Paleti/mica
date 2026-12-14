// Serves the props of every component to the docs site as
// `virtual:mica-props`, read fresh from src/ and reloaded when it changes.
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { readAll, sources } from "./props.ts";

const id = "virtual:mica-props";
const src = fileURLToPath(new URL("../../src", import.meta.url));

export const micaProps = (): Plugin => ({
  name: "mica-props",
  resolveId: (source) => (source === id ? `\0${id}` : undefined),
  load(loaded) {
    if (loaded !== `\0${id}`) return;
    for (const file of sources(src)) this.addWatchFile(file);
    return `export default ${JSON.stringify(readAll(src))};`;
  },
});
