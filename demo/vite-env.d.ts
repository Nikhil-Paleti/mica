/// <reference types="vite/client" />

/** mica's version from package.json, set by demo/vite.config.ts. */
declare const __MICA_VERSION__: string;

declare module "virtual:mica-props" {
  const docs: import("./docs/props").ComponentDoc[];
  export default docs;
}

declare module "virtual:mica-guides" {
  /** Each guide's page HTML and its Markdown, by id. */
  const guides: Record<string, { html: string; markdown: string }>;
  export default guides;
}
