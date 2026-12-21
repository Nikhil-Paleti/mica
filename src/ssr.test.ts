// Every component renders on the server: nothing touches window, document or
// navigator when mica is imported or during the first render. Node has no
// window or document, so reading either throws unless guarded; it has a
// navigator of its own, so that one is a trap here that throws when read.
import type { Component } from "svelte";
import { render } from "svelte/server";
import { beforeAll, describe, expect, it } from "vitest";
import { exported, props } from "./fixtures/props";

let mica: Record<string, unknown>;

beforeAll(async () => {
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    get() {
      throw new Error("navigator read on the server");
    },
  });
  // Imported only now, so the trap is set before mica's modules run.
  const [rooted, canvas] = await Promise.all([
    import("./index"),
    import("./canvas"),
  ]);
  mica = { ...rooted, ...canvas };
  // Compiling every component for the server can be slow on a busy machine.
}, 30_000);

describe("server rendering", () => {
  it("has props for every exported component", () => {
    expect(exported().sort()).toEqual(Object.keys(props).sort());
  });

  it("renders every component with svelte/server without throwing", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
    for (const name of exported()) {
      if (name === "ColumnRow") continue;
      const component = mica[name] as Component<Record<string, unknown>>;
      expect(component, name).toBeTypeOf("function");
      let html = "";
      expect(() => {
        html = render(component, { props: props[name]! }).body;
      }, name).not.toThrow();
      expect(html, name).not.toBe("");
    }
  });

  it("renders a ColumnRow inside its ListColumns", async () => {
    const { default: Harness } =
      await import("./lists/fixtures/ColumnsHarness.svelte");
    expect(render(Harness).body).toContain("Opaque panel");
  });

  it("imports the toast store without touching the page", async () => {
    const { toast, toasts, dismiss } = await import("./feedback/toast.svelte");
    const id = toast("Saved");
    expect(toasts.map((t) => t.text)).toEqual(["Saved"]);
    dismiss(id);
    expect(toasts).toHaveLength(0);
  });
});
