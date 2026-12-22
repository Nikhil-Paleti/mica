import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pageTransition } from "./page-transition";

const root = document.documentElement;
const list = `<ul>${["a", "b"].map((id) => `<li id="${id}"><button>Note ${id}</button></li>`).join("")}</ul>`;
const note = `<button>Back</button><h1>Note b</h1>`;

let page: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = `<nav></nav><main data-mica-page style="overflow: auto">${list}</main>`;
  page = document.querySelector("main")!;
});
afterEach(() => {
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, "startViewTransition");
});

const show = (html: string) => () => void (page.innerHTML = html);
const b = { item: () => document.getElementById("b") };

/** Stands in for the browser: notes what had the name before and after. */
function viewTransitions() {
  const seen: { kind?: string; from?: string; to?: string }[] = [];
  const named = () =>
    [...document.querySelectorAll<HTMLElement>("*")]
      .filter((el) => el.style.viewTransitionName === "mica-page")
      .map((el) => el.id || el.localName)
      .join();
  Object.assign(document, {
    startViewTransition(update: () => Promise<void>) {
      const entry: (typeof seen)[number] = { from: named() };
      seen.push(entry);
      const updated = Promise.resolve().then(update);
      const finished = updated.then(() => {
        entry.to = named();
        entry.kind = root.dataset.micaTransition;
      });
      return { ready: updated, updateCallbackDone: updated, finished };
    },
  });
  Element.prototype.getAnimations ??= () => [];
  return seen;
}

describe("pageTransition", () => {
  it("changes the page with no view transitions, and moves the focus", async () => {
    page.scrollTop = 120;
    await pageTransition("forward", show(note), b);
    expect(page.scrollTop).toBe(0);
    expect(page.querySelector("h1")).toHaveFocus();
    await pageTransition("backward", show(list), b);
    expect(page.scrollTop).toBe(120);
    expect(document.querySelector("#b button")).toHaveFocus();
  });

  it("goes back through every level", async () => {
    page.scrollTop = 10;
    await pageTransition("forward", show(note));
    page.scrollTop = 20;
    await pageTransition("forward", show(note));
    await pageTransition("backward", show(note));
    expect(page.scrollTop).toBe(20);
    await pageTransition("backward", show(list));
    expect(page.scrollTop).toBe(10);
  });

  it("keeps the focus on a button that stays, such as Next", async () => {
    page.innerHTML = `<button>Next</button><h1>Note a</h1>`;
    const next = page.querySelector("button")!;
    next.focus();
    await pageTransition("next", () => {
      page.querySelector("h1")!.textContent = "Note b";
    });
    expect(next).toHaveFocus();
  });

  it("starts on the autofocus field of a page that has one", async () => {
    await pageTransition("forward", show(`<h1>New</h1><input autofocus />`));
    expect(page.querySelector("input")).toHaveFocus();
  });

  it("names the page, and the card where one grows", async () => {
    const seen = viewTransitions();
    await pageTransition("forward", show(note), b);
    await pageTransition("backward", show(list), b);
    await pageTransition("expand", show(note), b);
    await pageTransition("collapse", show(list), b);
    expect(seen).toEqual([
      { kind: "forward", from: "main", to: "main" },
      { kind: "backward", from: "main", to: "main" },
      { kind: "expand", from: "b", to: "main" },
      { kind: "collapse", from: "main", to: "b" },
    ]);
    expect(root.dataset.micaTransition).toBeUndefined();
    expect(root.getAttribute("style") ?? "").toBe("");
    expect(page.style.viewTransitionName).toBe("");
  });

  it("slides instead when there is no card on screen to grow from", async () => {
    const seen = viewTransitions();
    await pageTransition("expand", show(note));
    await pageTransition("collapse", show(list), { item: () => null });
    expect(seen.map((s) => s.kind)).toEqual(["forward", "backward"]);
  });

  it("moves the whole window with no data-mica-page", async () => {
    page.removeAttribute("data-mica-page");
    const seen = viewTransitions();
    await pageTransition("next", show(note));
    expect(seen).toEqual([{ kind: "next", from: "html", to: "html" }]);
  });

  it("fades with reduced motion", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation(
      (media) =>
        ({
          matches: media.includes("reduced-motion"),
          addEventListener() {},
          removeEventListener() {},
        }) as unknown as MediaQueryList,
    );
    const seen = viewTransitions();
    await pageTransition("expand", show(note), b);
    expect(seen).toEqual([{ kind: "fade", from: "main", to: "main" }]);
  });

  it("lets a second call take over from the first", async () => {
    const seen = viewTransitions();
    const first = pageTransition("forward", show(note), b);
    const second = pageTransition("backward", show(list), b);
    await Promise.all([first, second]);
    expect(seen).toHaveLength(2);
    expect(page.querySelector("ul")).toBeTruthy();
    expect(root.dataset.micaTransition).toBeUndefined();
    expect(page.style.viewTransitionName).toBe("");
  });

  it("passes on a change that fails, and cleans up", async () => {
    viewTransitions();
    const fail = pageTransition("forward", () => Promise.reject("offline"));
    await expect(fail).rejects.toBe("offline");
    expect(root.dataset.micaTransition).toBeUndefined();
  });
});
