/// <reference types="vite/client" />

declare module "virtual:mica-props" {
  const docs: import("./docs/props").ComponentDoc[];
  export default docs;
}
