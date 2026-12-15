import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import EmptyState from "./EmptyState.svelte";

describe("EmptyState", () => {
  it("shows a title, an optional line and an action", () => {
    render(EmptyState, {
      props: {
        title: "No tasks yet",
        description: "Tasks you add to this project show up here.",
        action: createRawSnippet(() => ({
          render: () => `<button>Create task</button>`,
        })),
      },
    });
    expect(screen.getByText("No tasks yet")).toHaveClass(
      "mica-empty-state-title",
    );
    expect(screen.getByText(/show up here/)).toHaveClass(
      "mica-empty-state-description",
    );
    expect(screen.getByRole("button", { name: "Create task" })).toBeTruthy();
  });

  it("is just a line when that's all it gets", () => {
    const { container } = render(EmptyState, {
      props: { title: "Nothing done today", variant: "inline" },
    });
    expect(container.querySelector(".mica-empty-state")).toHaveClass("inline");
    expect(container.querySelectorAll("p")).toHaveLength(1);
    expect(container.querySelector(".mica-empty-state-action")).toBeNull();
  });
});
