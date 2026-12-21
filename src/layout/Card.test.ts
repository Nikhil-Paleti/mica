import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import Card from "./Card.svelte";
import CardHarness from "./fixtures/CardHarness.svelte";

describe("Card", () => {
  it("is a plain surface without href or onclick", () => {
    const children = createRawSnippet(() => ({ render: () => "<p>Hi</p>" }));
    const { container } = render(Card, { props: { children } });
    const card = container.querySelector(".mica-card") as HTMLElement;
    expect(card).not.toHaveClass("interactive");
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("is outlined by default and takes Material's filled and elevated styles", () => {
    const children = createRawSnippet(() => ({ render: () => "<p>Hi</p>" }));
    const { container, rerender } = render(Card, { props: { children } });
    const card = container.querySelector(".mica-card") as HTMLElement;
    expect(card).toHaveClass("outlined");
    rerender({ children, variant: "elevated" });
    expect(card).toHaveClass("elevated");
    expect(card).not.toHaveClass("outlined");
  });

  it("fades for done work with muted", () => {
    const children = createRawSnippet(() => ({ render: () => "<p>Hi</p>" }));
    const { container } = render(Card, { props: { children, muted: true } });
    expect(container.querySelector(".mica-card")).toHaveClass("muted");
  });

  it("opens as one named button, from a press or the keyboard", async () => {
    const onclick = vi.fn();
    const onstep = vi.fn();
    const { container } = render(CardHarness, { props: { onclick, onstep } });
    const user = userEvent.setup();
    const open = screen.getByRole("button", { name: "Documentation" });
    await user.click(open);
    expect(onclick).toHaveBeenCalledOnce();

    await user.tab();
    await user.tab({ shift: true });
    expect(open).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onclick).toHaveBeenCalledTimes(2);

    // A control on the card keeps its own press.
    await user.click(screen.getByRole("button", { name: "Tick next step" }));
    expect(onstep).toHaveBeenCalledOnce();
    expect(onclick).toHaveBeenCalledTimes(2);

    const card = container.querySelector(".mica-card") as HTMLElement;
    expect(card).toHaveClass("interactive");
    expect(card.dataset.id).toBe("docs");
  });

  it("opens as a link with href", () => {
    render(CardHarness, { props: { href: "/projects/docs" } });
    expect(screen.getByRole("link", { name: "Documentation" })).toHaveAttribute(
      "href",
      "/projects/docs",
    );
  });

  it("rings a selected card in its color and marks it current", () => {
    const { container } = render(CardHarness, {
      props: { onclick: () => {}, selected: true, color: "blue" },
    });
    const card = container.querySelector(".mica-card") as HTMLElement;
    expect(card).toHaveClass("selected");
    expect(card.style.getPropertyValue("--card-ring")).toBe(
      "var(--mica-label-blue)",
    );
    expect(card.style.getPropertyValue("--card-wash")).toBe(
      "var(--mica-label-blue-soft)",
    );
    expect(
      screen.getByRole("button", { name: "Documentation" }),
    ).toHaveAttribute("aria-current", "true");
  });

  it("follows the app accent without a color", () => {
    const { container } = render(CardHarness, {
      props: { onclick: () => {}, selected: true },
    });
    const card = container.querySelector(".mica-card") as HTMLElement;
    expect(card.style.getPropertyValue("--card-ring")).toBe("");
  });
});
