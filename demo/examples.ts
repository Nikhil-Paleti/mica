// Each entry page's copyable example: its demo's source as an app would
// write it, served by the mica-examples plugin. Keyed by entry id.
import type { Component } from "svelte";
import { groups } from "./gallery/registry";

const demos = import.meta.glob<Component>("./gallery/*Demo.svelte", {
  import: "default",
  eager: true,
});
const sources = import.meta.glob<string>("./gallery/*Demo.svelte", {
  query: "?example",
  import: "default",
  eager: true,
});

const fileOf = new Map(
  Object.entries(demos).map(([file, demo]) => [demo, file]),
);

export const examples: Record<string, string> = Object.fromEntries(
  groups.flatMap((g) =>
    g.entries.flatMap((e) => {
      const file = fileOf.get(e.demo);
      const source = file && sources[file];
      return source ? [[e.id, source]] : [];
    }),
  ),
);
