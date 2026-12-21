import "@testing-library/jest-dom/vitest";

// jsdom has <dialog> but not show(), showModal() or close().
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.show ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}

// jsdom has no Web Animations; Svelte transitions need animate(). Finish at once.
if (typeof Element !== "undefined" && !Element.prototype.animate) {
  Element.prototype.animate = function () {
    const animation = {
      onfinish: null as null | (() => void),
      oncancel: null,
      currentTime: 0,
      playState: "finished",
      finished: Promise.resolve(),
      cancel() {},
      play() {},
      pause() {},
      finish() {},
    };
    setTimeout(() => animation.onfinish?.(), 0);
    return animation as unknown as Animation;
  };
}

// jsdom lays nothing out, so every box is 0×0 at the origin. Floating layers
// (Bits UI, Floating UI) then think their trigger is clipped and hide. Give
// elements a small box so menus, selects and popovers show as in a browser.
if (typeof Element !== "undefined") {
  const zero = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    const rect = zero.call(this);
    if (rect.width || rect.height) return rect;
    // A SplitView docks only with room for its panel and content: give it
    // a wide box, as on a desktop.
    if (this.classList.contains("mica-split-view"))
      return DOMRect.fromRect({ x: 0, y: 0, width: 1600, height: 900 });
    return DOMRect.fromRect({ x: 0, y: 0, width: 100, height: 20 });
  };
  // Bits UI treats an element with no client rects as hidden.
  const rects = Element.prototype.getClientRects;
  Element.prototype.getClientRects = function () {
    const list = rects.call(this);
    if (list.length || !this.isConnected) return list;
    const box = this.getBoundingClientRect();
    return Object.assign([box], {
      item: (i: number) => (i ? null : box),
    }) as unknown as DOMRectList;
  };
}

// Neither are ResizeObserver or scrollIntoView, which Bits UI uses.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
if (typeof Element !== "undefined")
  Element.prototype.scrollIntoView ??= () => {};

// clientWidth and clientHeight are 0 too, so any ancestor with overflow
// hidden (the body, while a menu locks scrolling) clips the trigger away.
// Match them to the box above, and the page to the window.
if (typeof HTMLElement !== "undefined") {
  for (const [name, side] of [
    ["clientWidth", "width"],
    ["clientHeight", "height"],
  ] as const) {
    Object.defineProperty(HTMLElement.prototype, name, {
      configurable: true,
      get(this: HTMLElement) {
        return this.getBoundingClientRect()[side];
      },
    });
  }
}
if (typeof document !== "undefined") {
  Object.defineProperty(document.documentElement, "clientWidth", {
    configurable: true,
    get: () => window.innerWidth,
  });
  Object.defineProperty(document.documentElement, "clientHeight", {
    configurable: true,
    get: () => window.innerHeight,
  });
}

// Pointer capture, which Bits UI's Select uses, isn't in jsdom either.
if (typeof Element !== "undefined") {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
}

// jsdom has no matchMedia. Answer width queries from window.innerWidth
// (1024 by default) so components that follow the screen size can be tested;
// anything else doesn't match.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) => {
    const width = window.innerWidth;
    const tests: boolean[] = [];
    for (const [, name, op, px] of query.matchAll(
      /\((min-width|max-width|width)\s*(:|<=|>=|<|>)\s*([\d.]+)px\)/g,
    )) {
      const n = Number(px);
      if (name === "min-width") tests.push(width >= n);
      else if (name === "max-width") tests.push(width <= n);
      else if (op === "<") tests.push(width < n);
      else if (op === "<=") tests.push(width <= n);
      else if (op === ">") tests.push(width > n);
      else if (op === ">=") tests.push(width >= n);
    }
    return {
      matches: tests.length > 0 && tests.every(Boolean),
      media: query,
      onchange: null,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList;
  };
}
