<script lang="ts">
  import "../utils/touch-target.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import Icon from "../icons/Icon.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "title" | "color"
  > {
    /** Heading text. Truncates when long; also names the panel for screen readers. */
    title?: string;
    /** Level of the `title` heading, to fit the page's outline. Default 2 (an h2). */
    headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
    /** Custom header content in place of `title`, e.g. an ID and a title. */
    header?: Snippet;
    /** Buttons on the right of the header. They wrap below the title rather than overlap it. */
    actions?: Snippet;
    /** Sticky footer, e.g. dialog buttons. */
    footer?: Snippet;
    children: Snippet;
    /** Shows a close button that calls this. */
    onclose?: () => void;
    closeLabel?: string;
    /** Name for screen readers when there is no `title`. */
    label?: string;
    element?: "section" | "aside" | "div";
    /** Docked to a window edge: no radius, only a left border. */
    flush?: boolean;
    /** Padding inside the body. Turn off for edge-to-edge lists. */
    padded?: boolean;
    /** Tints the panel to call it out: a label hue, a state (ok, warn, danger, info) or any CSS color. A soft wash and a line in the color; text stays normal. */
    color?: string;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    title,
    headingLevel = 2,
    header,
    actions,
    footer,
    children,
    onclose,
    closeLabel = "Close",
    label,
    element = "section",
    flush = false,
    padded = true,
    color,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const labelledby = $derived(
    [title && !header && titleId, rest["aria-labelledby"]]
      .filter(Boolean)
      .join(" ") || undefined,
  );
  const hasHead = $derived(!!(title || header || actions || onclose));
  const shades = $derived(color ? colorShades(color) : undefined);
</script>

<svelte:element
  this={element}
  {...rest}
  bind:this={ref}
  class={["mica-panel", className]}
  class:flush
  class:tinted={!!shades}
  style:--tint={shades?.soft}
  style:--tint-fill={shades?.fill}
  aria-labelledby={labelledby}
  aria-label={title && !header ? undefined : label}
>
  {#if hasHead}
    <header class="mica-panel-head">
      <div class="mica-panel-heading">
        {#if header}
          {@render header()}
        {:else if title}
          <svelte:element
            this={`h${headingLevel}`}
            id={titleId}
            class="mica-panel-title"
          >
            {title}
          </svelte:element>
        {/if}
      </div>
      {#if actions || onclose}
        <div class="mica-panel-actions">
          {@render actions?.()}
          {#if onclose}
            <button
              type="button"
              class="mica-panel-close mica-touch-target"
              aria-label={closeLabel}
              onclick={onclose}
            >
              <Icon name="close" size="xl" />
            </button>
          {/if}
        </div>
      {/if}
    </header>
  {/if}
  <div class="mica-panel-body" class:padded>
    {@render children()}
  </div>
  {#if footer}
    <footer class="mica-panel-foot">{@render footer()}</footer>
  {/if}
</svelte:element>

<style>
  @layer mica {
    .mica-panel {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
      isolation: isolate;
      border: var(--mica-line-width) solid var(--mica-panel-line);
      border-radius: var(--mica-panel-radius);
      background: var(--mica-panel);
      color: var(--mica-on-surface);
    }
    .mica-panel.tinted {
      border-color: color-mix(in srgb, var(--tint-fill) 35%, transparent);
      background: linear-gradient(var(--tint), var(--tint)), var(--mica-panel);
    }
    .mica-panel.flush {
      border-width: 0 0 0 1px;
      border-radius: 0;
    }
    .mica-panel-head {
      display: flex;
      flex: none;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mica-space-2) var(--mica-space-3);
      min-height: var(--mica-control-lg);
      padding: var(--mica-space-2) var(--mica-space-4);
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
    }
    .mica-panel-heading {
      display: flex;
      flex: 1 1 12rem;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
    }
    .mica-panel-title {
      margin: 0;
      overflow: hidden;
      color: var(--mica-on-surface);
      font: var(--mica-type-title-large);
      letter-spacing: var(--mica-tracking-title-large);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-panel-actions {
      display: flex;
      flex: 0 0 auto;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mica-space-1);
      margin-left: auto;
    }
    .mica-panel-close {
      display: grid;
      place-items: center;
      width: var(--mica-control-md);
      height: var(--mica-control-md);
      margin-right: calc(-1 * var(--mica-space-2));
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: transparent;
      color: var(--mica-on-surface-variant);
      cursor: pointer;
      transition: background var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    /* Material's standard icon button: state layers of its icon color. */
    .mica-panel-close:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
    }
    .mica-panel-close:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-panel-close:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    /* Positioned, so text hidden for screen readers scrolls with the body
       instead of reaching past the panel and scrolling the page. */
    .mica-panel-body {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
    }
    .mica-panel-body.padded {
      padding: var(--mica-space-4);
    }
    /* On a phone, panels in an app frame go edge to edge with no edge line
       at all, not a clear one a pixel wide. Over a TabBar in the frame, a
       page's body fades out above the bar instead of being cut at it. */
    @media (max-width: 639.98px) {
      :global(.mica-frame) .mica-panel {
        border-width: 0;
      }
      :global(
        .mica-frame:has(> .mica-tab-bar)
          .mica-panel-body:not(.mica-panel-body .mica-panel-body)
      ) {
        mask-image: linear-gradient(
          to bottom,
          black calc(100% - var(--mica-frame-fade)),
          transparent
        );
      }
    }
    .mica-panel-foot {
      display: flex;
      flex: none;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--mica-space-2);
      padding: var(--mica-space-3) var(--mica-space-4);
      border-top: var(--mica-line-width) solid var(--mica-outline-variant);
    }
  }
</style>
