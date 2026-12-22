import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { fly } from "svelte/transition";
import { afterEach, describe, expect, it, vi } from "vitest";
import Toaster from "../feedback/Toaster.svelte";
import { dismiss, toast, toasts } from "../feedback/toast.svelte";
import AccordionHarness from "../layout/fixtures/AccordionHarness.svelte";
import { motionDuration, motionSafe, reducedMotion } from "./motion.svelte";

/** matchMedia that says yes to reduced motion when `reduce` is true. */
function prefer(reduce: boolean) {
  const real = window.matchMedia;
  return vi.spyOn(window, "matchMedia").mockImplementation((query: string) =>
    query.includes("prefers-reduced-motion")
      ? ({
          matches: reduce,
          media: query,
          addEventListener() {},
          removeEventListener() {},
        } as unknown as MediaQueryList)
      : real(query),
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  for (const t of [...toasts]) dismiss(t.id);
});

describe("reduced motion", () => {
  it("reads the system setting", () => {
    prefer(true);
    expect(reducedMotion()).toBe(true);
    expect(motionDuration(160)).toBe(0);
    prefer(false);
    expect(reducedMotion()).toBe(false);
    expect(motionDuration(160)).toBe(160);
  });

  it("makes a transition a short fade while it's asked for", () => {
    const node = document.createElement("div");
    const flyIn = motionSafe(fly);
    const run = () =>
      flyIn(node, { y: 8, duration: 160 }, { direction: "in" }) as {
        duration?: number;
        css: (t: number, u: number) => string;
      };
    prefer(true);
    expect(run().duration).toBe(100);
    expect(run().css(0.5, 0.5)).toBe("opacity: 0.5");
    prefer(false);
    expect(run().duration).toBe(160);
    expect(run().css(0.5, 0.5)).toContain("translate");
  });

  it("is used by the components with script transitions", async () => {
    /** The longest animation Toaster and Accordion ask for. */
    async function longest(reduce: boolean) {
      prefer(reduce);
      const animate = vi.spyOn(Element.prototype, "animate");
      const toaster = render(Toaster);
      flushSync(() => toast("Saved"));
      const accordion = render(AccordionHarness);
      await userEvent
        .setup()
        .click(screen.getByRole("button", { name: "Sync" }));
      const most = Math.max(
        0,
        ...animate.mock.calls.map(
          (call) =>
            Number((call[1] as KeyframeAnimationOptions)?.duration) || 0,
        ),
      );
      toaster.unmount();
      accordion.unmount();
      vi.restoreAllMocks();
      return most;
    }
    expect(await longest(false)).toBeGreaterThan(100);
    expect(await longest(true)).toBe(100);
  });
});
