<script lang="ts" module>
  /** A key and what it does to the selection: { key: "Enter", label: "opens it" }. */
  export interface CanvasKeyHint {
    key: string;
    label: string;
  }

  /** The words a CanvasSelectionBar says of its own. Pass any of them in `labels`. */
  export interface CanvasSelectionBarLabels {
    /** What is selected, given the selected items' names. */
    selected: (names: string[]) => string;
    /** The default hints' words. */
    open: string;
    link: string;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { withLabels } from "../utils/locale";
  import { getCanvas } from "./context";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /**
     * Keys to show beside the selection, each with what it does. Default
     * Enter opens it, and L draws a link when the surface has `onconnect`.
     * Hidden on touch screens.
     */
    hints?: CanvasKeyHint[];
    /** Buttons or more after the hints, given the selected ids. */
    children?: Snippet<[string[]]>;
    /**
     * Its own words, for another language. `selected`: one name gives
     * `${name} selected`, more give `${count} selected`.
     */
    labels?: Partial<CanvasSelectionBarLabels>;
    class?: ClassValue;
    /** The root element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    hints,
    children,
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<CanvasSelectionBarLabels>(
      {
        selected: (names) =>
          names.length === 1
            ? `${names[0]} selected`
            : `${names.length} selected`,
        open: "opens it",
        link: "draws a link",
      },
      labels,
    ),
  );
  const canvas = getCanvas();
  const ids = $derived([...(canvas?.selected ?? [])]);
  /** An item's or connector's name, as screen readers read it. */
  const nameOf = (id: string) =>
    (
      canvas?.items.get(id)?.element ??
      ref
        ?.closest(".mica-canvas-surface")
        ?.querySelector(`[data-id="${CSS.escape(id)}"]`)
    )?.getAttribute("aria-label") ?? id;
  const names = $derived(ids.map(nameOf));
  const shownHints = $derived(
    hints ?? [
      { key: "Enter", label: words.open },
      ...(canvas?.connectable && ids.length === 1
        ? [{ key: "L", label: words.link }]
        : []),
    ],
  );
</script>

<!-- Says what is selected as it changes; empty while nothing is. -->
<div
  role="status"
  {...rest}
  bind:this={ref}
  class={["mica-canvas-selection-bar", className]}
  class:shown={ids.length > 0}
>
  {#if ids.length}
    <span class="mica-canvas-selection-bar-title">{words.selected(names)}</span>
    {#each shownHints as hint (hint.key)}
      {" "}<span class="mica-canvas-selection-bar-hint">
        <kbd>{hint.key}</kbd>
        {hint.label}
      </span>
    {/each}
    {@render children?.(ids)}
  {/if}
</div>

<style>
  @layer mica {
    /* Sits in a CanvasSurface's overlay, at its top middle; a class moves it. */
    .mica-canvas-selection-bar {
      position: absolute;
      left: 50%;
      top: var(--mica-space-4);
      translate: -50% 0;
      display: none;
      align-items: center;
      gap: var(--mica-space-3);
      max-width: calc(100% - var(--mica-space-4) * 2);
      min-height: var(--mica-control-sm);
      padding: 0 var(--mica-space-4);
      box-sizing: border-box;
      overflow: hidden;
      border-radius: var(--mica-radius-full);
      background: var(--mica-accent);
      box-shadow: var(--mica-shadow-popover);
      color: var(--mica-on-accent);
      font: var(--mica-type-caption);
      white-space: nowrap;
    }
    .mica-canvas-selection-bar.shown {
      display: flex;
    }
    .mica-canvas-selection-bar-title {
      overflow: hidden;
      font-weight: var(--mica-weight-medium);
      text-overflow: ellipsis;
    }
    /* A ghost button on the bar reads in the bar's own color, not as one
       turned off. */
    .mica-canvas-selection-bar :global(.mica-button.ghost) {
      color: inherit;
    }
    .mica-canvas-selection-bar
      :global(.mica-button.ghost:hover:not(:disabled, [aria-busy])) {
      background: color-mix(in srgb, var(--mica-on-accent) 16%, transparent);
      color: inherit;
    }
    .mica-canvas-selection-bar :global(.mica-button:focus-visible) {
      outline-color: var(--mica-on-accent);
    }
    /* Keys in bold mono on the pill, not as key caps. */
    kbd {
      padding: 0;
      border: 0;
      background: none;
      box-shadow: none;
      color: inherit;
      font: inherit;
      font-family: var(--mica-font-mono);
      font-weight: var(--mica-weight-semibold);
    }
    /* Keys mean nothing to a finger. */
    @media (pointer: coarse) {
      .mica-canvas-selection-bar-hint {
        display: none;
      }
    }
  }
</style>
