/// <reference types="vite/client" />

/** mica's version from package.json, set by demo/vite.config.ts. */
declare const __MICA_VERSION__: string;

declare module "virtual:mica-props" {
  const docs: import("./docs/props").ComponentDoc[];
  export default docs;
}
