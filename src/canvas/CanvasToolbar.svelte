<script lang="ts" module>
  import { addIcons } from "../icons/icons";
  import { canvasIcons } from "./icons";

  addIcons(canvasIcons);

  /** A zoom button: its words, and the zoom it goes to, or "fit" to fit everything. */
  export interface CanvasZoom {
    label: string;
    scale: number | "fit";
  }

  /** The words a CanvasToolbar says of its own. Pass any of them in `labels`. */
  export interface CanvasToolbarLabels {
    /** Name of the bar, for screen readers. */
    toolbar: string;
    /** The default tools' names. */
    select: string;
    pan: string;
    /** The default zoom button that fits everything. */
    overview: string;
  }
</script>

<script lang="ts">
  import "../utils/touch-target.css";
  import { Toolbar } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { keepToastsClear } from "../feedback/toast.svelte";
  import Icon from "../icons/Icon.svelte";
  import { withLabels } from "../utils/locale";
  import type { Option } from "../utils/option";
  import { getCanvas } from "./context";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /**
     * The tools, one pressed at a time: icon buttons named by their labels,
     * with `hint` read as their key. Default Select and Pan; add the app's
     * own, such as { value: "frame", label: "Frame", icon: "frame" }.
     */
    tools?: Option[];
    /**
     * The pressed tool: `bind:tool`. Default "select". What a tool does is
     * the app's: Select and Pan map to the surface's `ground`, "select" and "pan".
     */
    tool?: string;
    /** Called when a tool is pressed. */
    ontool?: (tool: string) => void;
    /**
     * Zoom buttons after the tools, pressed while the canvas is at their
     * zoom. Default Overview (fits everything), 50% and 100%; [] for none.
     * On a narrow canvas, such as a phone's, the bar tightens and the one
     * that fits everything shows as an icon.
     */
    zooms?: CanvasZoom[];
    /** Its own words, for another language: `toolbar`, `select`, `pan`, `overview`. */
    labels?: Partial<CanvasToolbarLabels>;
    class?: ClassValue;
    /** The root element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    tools,
    tool = $bindable("select"),
    ontool,
    zooms,
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<CanvasToolbarLabels>(
      {
        toolbar: "Canvas tools",
        select: "Select",
        pan: "Pan",
        overview: "Overview",
      },
      labels,
    ),
  );
  const canvas = getCanvas();
  const shownTools = $derived<Option[]>(
    tools ?? [
      { value: "select", label: words.select, icon: "cursor", hint: "V" },
      { value: "pan", label: words.pan, icon: "pan", hint: "H" },
    ],
  );
  const shownZooms = $derived<CanvasZoom[]>(
    zooms ?? [
      { label: words.overview, scale: "fit" },
      { label: "50%", scale: 0.5 },
      { label: "100%", scale: 1 },
    ],
  );

  /** The zoom that fits everything, when the view is there now. */
  const fitting = $derived.by(() => {
    if (!canvas) return false;
    const { view } = canvas;
    const fit = canvas.fitted();
    return (
      !!fit &&
      Math.abs(fit.scale - view.scale) < 0.001 &&
      Math.abs(fit.x - view.x) < 0.5 &&
      Math.abs(fit.y - view.y) < 0.5
    );
  });

  /**
   * True while the view is where the zoom button would put it. Where
   * fitting everything lands at a zoom of its own, such as 100%, only the
   * button that fits shows pressed.
   */
  function at(zoom: CanvasZoom) {
    if (!canvas) return false;
    const fits = shownZooms.some((z) => z.scale === "fit");
    if (zoom.scale === "fit") return fitting;
    if (fits && fitting) return false;
    return Math.abs(canvas.view.scale - zoom.scale) < 0.001;
  }

  function go(zoom: CanvasZoom) {
    if (zoom.scale === "fit") canvas?.fit();
    else canvas?.zoomTo(zoom.scale);
  }
</script>

<Toolbar.Root {...rest as Toolbar.RootProps} bind:ref loop>
  {#snippet child({ props })}
    <div
      {...props}
      class={["mica-canvas-toolbar", className]}
      aria-label={words.toolbar}
      {@attach keepToastsClear}
    >
      <Toolbar.Group
        type="single"
        value={tool}
        onValueChange={(next: string) => {
          // One tool is always pressed.
          if (!next) return;
          tool = next;
          ontool?.(next);
        }}
      >
        {#snippet child({ props })}
          <div {...props} class="mica-canvas-toolbar-group">
            {#each shownTools as item (item.value)}
              <Toolbar.GroupItem value={item.value} disabled={item.disabled}>
                {#snippet child({ props })}
                  <button
                    {...props}
                    class="mica-canvas-toolbar-tool mica-touch-target"
                    aria-label={item.label}
                    aria-keyshortcuts={item.hint}
                    title={item.hint
                      ? `${item.label} (${item.hint})`
                      : item.label}
                  >
                    {#if item.icon}<Icon
                        name={item.icon}
                        size="xl"
                        filled={item.value === tool}
                      />{:else}{item.label}{/if}
                  </button>
                {/snippet}
              </Toolbar.GroupItem>
            {/each}
          </div>
        {/snippet}
      </Toolbar.Group>
      {#if canvas && shownZooms.length}
        <span class="mica-canvas-toolbar-divider" aria-hidden="true"></span>
        {#each shownZooms as zoom (zoom.label)}
          <Toolbar.Button
            class="mica-canvas-toolbar-zoom mica-touch-target"
            aria-label={zoom.label}
            aria-pressed={at(zoom)}
            onclick={() => go(zoom)}
          >
            {#if zoom.scale === "fit"}<Icon
                name="fit"
                size="xl"
                class="mica-canvas-toolbar-fit"
              />{/if}<span class="mica-canvas-toolbar-label">{zoom.label}</span>
          </Toolbar.Button>
        {/each}
      {/if}
    </div>
  {/snippet}
</Toolbar.Root>

<style>
  @layer mica {
    /* Sits in a CanvasSurface's overlay, at its bottom middle; a class moves
     it. A Material floating toolbar: a pill 64 high on surface
     container at elevation 3, with 40px icon buttons; the current tool in secondary
     container with its icon filled. */
    .mica-canvas-toolbar {
      position: absolute;
      left: 50%;
      bottom: var(--mica-space-4);
      translate: -50% 0;
      display: flex;
      align-items: center;
      gap: var(--mica-space-1);
      max-width: calc(100% - var(--mica-space-4) * 2);
      padding: var(--mica-space-3) var(--mica-space-2);
      box-sizing: border-box;
      overflow-x: auto;
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface-container);
      box-shadow: var(--mica-elevation-3);
    }
    .mica-canvas-toolbar-group {
      display: flex;
      gap: var(--mica-space-1);
    }
    .mica-canvas-toolbar-tool,
    .mica-canvas-toolbar :global(.mica-canvas-toolbar-zoom) {
      display: inline-grid;
      flex: none;
      place-items: center;
      min-width: var(--mica-control-md);
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-3);
      box-sizing: border-box;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: transparent;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-canvas-toolbar-tool {
      padding: 0;
    }
    .mica-canvas-toolbar-tool:hover:not(:disabled),
    .mica-canvas-toolbar :global(.mica-canvas-toolbar-zoom:hover) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
    }
    .mica-canvas-toolbar-tool:active:not(:disabled),
    .mica-canvas-toolbar :global(.mica-canvas-toolbar-zoom:active) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-canvas-toolbar-tool[data-state="on"],
    .mica-canvas-toolbar
      :global(.mica-canvas-toolbar-zoom[aria-pressed="true"]) {
      background: var(--mica-secondary-container);
      color: var(--mica-on-secondary-container);
    }
    .mica-canvas-toolbar-tool[data-state="on"]:hover,
    .mica-canvas-toolbar
      :global(.mica-canvas-toolbar-zoom[aria-pressed="true"]:hover) {
      background: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-hover),
        var(--mica-secondary-container)
      );
    }
    .mica-canvas-toolbar-tool:focus-visible,
    .mica-canvas-toolbar :global(.mica-canvas-toolbar-zoom:focus-visible) {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-line-width-strong));
    }
    .mica-canvas-toolbar-tool:disabled {
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .mica-canvas-toolbar :global(.mica-canvas-toolbar-fit) {
      display: none;
    }
    /* A narrow canvas, such as a phone's: smaller buttons, and fitting
       everything as an icon, so the bar fits without scrolling. */
    @container (max-width: 30rem) {
      .mica-canvas-toolbar {
        padding: var(--mica-space-1);
        gap: 2px;
      }
      .mica-canvas-toolbar-group {
        gap: 2px;
      }
      .mica-canvas-toolbar-tool,
      .mica-canvas-toolbar :global(.mica-canvas-toolbar-zoom) {
        min-width: var(--mica-control-sm);
        height: var(--mica-control-sm);
        padding: 0 var(--mica-space-1);
      }
      .mica-canvas-toolbar-tool {
        padding: 0;
      }
      .mica-canvas-toolbar :global(.mica-canvas-toolbar-fit) {
        display: block;
      }
      .mica-canvas-toolbar
        :global(.mica-canvas-toolbar-fit + .mica-canvas-toolbar-label) {
        display: none;
      }
      .mica-canvas-toolbar-divider {
        margin: 0 2px;
      }
    }
    /* The narrowest phones. */
    @container (max-width: 22rem) {
      .mica-canvas-toolbar-tool,
      .mica-canvas-toolbar :global(.mica-canvas-toolbar-zoom) {
        min-width: calc(var(--mica-control-sm) - 4px);
        height: calc(var(--mica-control-sm) - 4px);
        padding: 0 2px;
      }
      .mica-canvas-toolbar-tool {
        padding: 0;
      }
    }
    .mica-canvas-toolbar-divider {
      flex: none;
      width: var(--mica-line-width);
      height: var(--mica-space-6);
      margin: 0 var(--mica-space-1);
      background: var(--mica-outline-variant);
    }
  }
</style>
