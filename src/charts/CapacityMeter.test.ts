import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import CapacityMeter from "./CapacityMeter.svelte";
import { formatDuration } from "../utils/duration";

const parts = (container: HTMLElement) =>
  [...container.querySelectorAll(".mica-meter-track i")].map((i) => [
    i.className.replace(/\s*svelte-\S+/, "").replace("mica-meter-track-", ""),
    parseFloat((i as HTMLElement).style.width),
  ]);

const here = dirname(fileURLToPath(import.meta.url));

describe("CapacityMeter", () => {
  it("is a meter of used against the limit, with what's planned", () => {
    const { container } = render(CapacityMeter, {
      props: {
        value: 600,
        planned: 1800,
        limit: 2400,
        label: "Work this week",
        format: formatDuration,
      },
    });
    const meter = screen.getByRole("meter", { name: "Work this week" });
    expect(meter).toHaveAttribute("aria-valuenow", "600");
    expect(meter).toHaveAttribute("aria-valuemax", "2400");
    expect(meter).toHaveAttribute(
      "aria-valuetext",
      "10h used of 40h, 30h planned",
    );
    expect(container).toHaveTextContent(/10h of 40h\s*30h planned/);
    expect(parts(container)).toEqual([
      ["used", 25],
      ["plan", 50],
    ]);
    expect(container.querySelector(".mica-meter-track-limit")).toBeNull();
  });

  it("draws the part past the limit in danger, with a tick at the limit", () => {
    const { container } = render(CapacityMeter, {
      props: {
        value: 2700,
        planned: 3000,
        limit: 2400,
        label: "Work this week",
        format: formatDuration,
      },
    });
    expect(screen.getByRole("meter")).toHaveAttribute(
      "aria-valuetext",
      "45h used of 40h, 50h planned, 10h over",
    );
    expect(
      container.querySelector(".mica-capacity-meter-excess"),
    ).toHaveTextContent("10h over");
    expect(parts(container)).toEqual([
      ["used", 80],
      ["used-over", 10],
      ["plan-over", 10],
    ]);
    expect(
      (container.querySelector(".mica-meter-track-limit") as HTMLElement).style
        .left,
    ).toBe("80%");
  });

  it("shows a limit that isn't set as an outline, and still names it", () => {
    const { container } = render(CapacityMeter, {
      props: {
        value: 90,
        label: "Personal",
        size: "sm",
        format: formatDuration,
      },
    });
    expect(screen.queryByRole("meter")).toBeNull();
    expect(
      screen.getByRole("img", {
        name: "Personal: 1h 30m used, no limit set",
      }),
    ).toBeTruthy();
    expect(container.querySelector(".mica-meter-track")).toHaveClass("unset");
    expect(container).toHaveTextContent("1h 30m · No limit set");
  });

  it("puts a dot between its amounts, and none after the last", () => {
    const source = readFileSync(join(here, "./CapacityMeter.svelte"), "utf8");
    expect(source).toMatch(
      /\.mica-capacity-meter-numbers > :not\(:last-child\)::after \{\s*content: "·";/,
    );
  });
});
