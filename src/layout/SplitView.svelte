<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { MediaQuery } from "svelte/reactivity";
  import { breakpoints } from "../foundations/breakpoints";
  import { SplitState, setSplit } from "./split.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children"
  > {
    /** The content: a list, a board, a page. */
    children: Snippet;
    /**
     * Where `SidePanel`s go. On wide screens an open one sits beside the
     * content; on narrower ones it opens as a `Sheet` over it. With the
     * SplitView set straight in `.mica-frame`, the docked one is a Panel of
     * its own on the frame, beside the page's Panel.
     */
    panel?: Snippet;
    /** The panel's width in px while it sits beside the content. Bind it to keep the width someone dragged to. */
    width?: number;
    /** The narrowest the panel can be dragged, in px. */
    minWidth?: number;
    /** The widest the panel can be dragged, in px. */
    maxWidth?: number;
    /** The content never gets narrower than this, in px: the panel gives way first. */
    minContent?: number;
    /**
     * From this screen width, in px, the panel sits beside the content, as
     * long as the SplitView itself has room for both (`minWidth` plus
     * `minContent`); otherwise it opens as a Sheet. Default 1400
     * (`breakpoints.xl`).
     */
    dockFrom?: number;
    /** Bindable, read only: whether an open SidePanel sits beside the content now, rather than opening as a Sheet. */
    docked?: boolean;
    /** Name of the handle between content and panel, for screen readers. */
    resizeLabel?: string;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    children,
    panel,
    width = $bindable(480),
    minWidth = 320,
    maxWidth = 960,
    minContent = 400,
    dockFrom = breakpoints.xl,
    docked = $bindable(false),
    resizeLabel = "Resize panel",
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  let total = $state(0);
  const wide = $derived(new MediaQuery(`(min-width: ${dockFrom}px)`, false));
  // Docks on a wide screen, and only with room for the panel and the
  // content side by side, so a narrow window or box never squeezes the
  // content away. Before it is measured, it goes by the screen.
  const room = $derived(total === 0 || total >= minWidth + minContent);
  const split = setSplit(new SplitState(() => wide.current && room));
  $effect.pre(() => {
    docked = split.docked;
  });
  const open = $derived(split.docked && split.shown > 0);

  const uid = $props.id();
  const widest = $derived(
    Math.max(
      minWidth,
      Math.min(maxWidth, total > 0 ? total - minContent : maxWidth),
    ),
  );
  const clamp = (px: number) =>
    Math.round(Math.min(widest, Math.max(minWidth, px)));
  const shown = $derived(clamp(width));

  let drag: { x: number; from: number } | undefined;

  function onpointerdown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    drag = { x: event.clientX, from: shown };
  }

  function onpointermove(event: PointerEvent) {
    if (!drag) return;
    // The panel is on the right: dragging left makes it wider.
    width = clamp(drag.from + drag.x - event.clientX);
  }

  function onpointerup(event: PointerEvent) {
    if (!drag) return;
    drag = undefined;
    (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
  }

  function onkeydown(event: KeyboardEvent) {
    const step = event.shiftKey ? 64 : 16;
    if (event.key === "ArrowLeft") width = clamp(shown + step);
    else if (event.key === "ArrowRight") width = clamp(shown - step);
    else if (event.key === "Home") width = minWidth;
    else if (event.key === "End") width = widest;
    else return;
    event.preventDefault();
  }
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-split-view", className]}
  class:docked={split.docked}
  class:open
  style:--panel="{shown}px"
  bind:clientWidth={total}
>
  <div class="mica-split-view-content">{@render children()}</div>
  {#if open}
    <!-- A focusable separator is a control (a splitter), which Svelte doesn't know. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div
      class="mica-split-view-handle"
      role="separator"
      tabindex="0"
      aria-label={resizeLabel}
      aria-orientation="vertical"
      aria-controls="{uid}-side"
      aria-valuenow={shown}
      aria-valuemin={minWidth}
      aria-valuemax={widest}
      {onpointerdown}
      {onpointermove}
      {onpointerup}
      onpointercancel={onpointerup}
      {onkeydown}
    ></div>
  {/if}
  <div id="{uid}-side" class="mica-split-view-side">{@render panel?.()}</div>
</div>

<style>
  @layer mica {
    .mica-split-view {
      position: relative;
      display: grid;
      flex: 1;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
      min-width: 0;
      min-height: 0;
      height: 100%;
    }
    .mica-split-view.open {
      grid-template-columns: minmax(0, 1fr) 0 var(--panel);
    }
    /* Set straight in an app frame (.mica-frame), the content and the
       docked panel are Panels of their own, with the frame gap between
       them and the handle in its middle. */
    :global(.mica-frame) > .mica-split-view.open {
      grid-template-columns: minmax(0, 1fr) var(--mica-frame-gap) var(--panel);
    }
    :global(.mica-frame) > .mica-split-view .mica-split-view-handle {
      justify-self: center;
    }
    /* A row, as in most app shells: content with flex 1 fills the width. */
    .mica-split-view-content {
      display: flex;
      min-width: 0;
      min-height: 0;
    }
    /* Below the docking width the panel is a Sheet, drawn over the page. */
    .mica-split-view-side {
      display: contents;
    }
    .docked .mica-split-view-side {
      display: none;
    }
    .docked.open .mica-split-view-side {
      display: flex;
      min-width: 0;
      min-height: 0;
    }
    /* A wider hit area than the line it sits on. */
    .mica-split-view-handle {
      position: relative;
      z-index: 2;
      width: 0;
      cursor: col-resize;
      outline: none;
      touch-action: none;
    }
    .mica-split-view-handle::before {
      content: "";
      position: absolute;
      inset: 0 -4px;
    }
    .mica-split-view-handle::after {
      content: "";
      position: absolute;
      top: 0;
      bottom: 0;
      left: -1px;
      width: var(--mica-line-width-strong);
      background: transparent;
      transition: background var(--mica-duration-short3)
        var(--mica-easing-standard-decelerate);
    }
    .mica-split-view-handle:hover::after,
    .mica-split-view-handle:active::after {
      background: var(--mica-outline);
    }
    .mica-split-view-handle:focus-visible::after {
      background: var(--mica-secondary);
    }
  }
</style>
