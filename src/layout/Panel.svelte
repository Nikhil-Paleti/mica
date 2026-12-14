<script lang="ts">
  import type { Snippet } from "svelte";
  import { colorShades } from "../foundations/color";

  interface Props {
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
    class?: string;
    style?: string;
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
    class: className = "",
    style,
  }: Props = $props();

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const hasHead = $derived(!!(title || header || actions || onclose));
  const shades = $derived(color ? colorShades(color) : undefined);
</script>

<svelte:element
  this={element}
  class="mica-panel {className}"
  class:flush
  class:tinted={!!shades}
  style:--tint={shades?.soft}
  style:--tint-fill={shades?.fill}
  {style}
  aria-labelledby={title && !header ? titleId : undefined}
  aria-label={title && !header ? undefined : label}
>
  {#if hasHead}
    <header class="head">
      <div class="heading">
        {#if header}
          {@render header()}
        {:else if title}
          <svelte:element this={`h${headingLevel}`} id={titleId} class="title">
            {title}
          </svelte:element>
        {/if}
      </div>
      {#if actions || onclose}
        <div class="actions">
          {@render actions?.()}
          {#if onclose}
            <button
              type="button"
              class="close"
              aria-label={closeLabel}
              onclick={onclose}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          {/if}
        </div>
      {/if}
    </header>
  {/if}
  <div class="body" class:padded>
    {@render children()}
  </div>
  {#if footer}
    <footer class="foot">{@render footer()}</footer>
  {/if}
</svelte:element>

<style>
  .mica-panel {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    isolation: isolate;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-surface);
    color: var(--mica-text);
  }
  .mica-panel.tinted {
    border-color: color-mix(in srgb, var(--tint-fill) 35%, transparent);
    background: linear-gradient(var(--tint), var(--tint)), var(--mica-surface);
  }
  .mica-panel.flush {
    border-width: 0 0 0 1px;
    border-radius: 0;
  }
  .head {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-2) var(--mica-space-3);
    min-height: 48px;
    padding: 10px var(--mica-space-4);
    border-bottom: var(--mica-line-width) solid var(--mica-line);
  }
  .heading {
    display: flex;
    flex: 1 1 12rem;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  .title {
    margin: 0;
    overflow: hidden;
    font-size: var(--mica-font-size-lg);
    font-weight: var(--mica-weight-semibold);
    line-height: var(--mica-leading-tight);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .actions {
    display: flex;
    flex: 0 0 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-1);
    margin-left: auto;
  }
  .close {
    display: grid;
    place-items: center;
    width: var(--mica-control-md);
    height: var(--mica-control-md);
    padding: 0;
    border: 0;
    border-radius: var(--mica-radius-md);
    background: transparent;
    color: var(--mica-text-2);
    cursor: pointer;
    transition: background var(--mica-duration-fast) var(--mica-ease);
  }
  .close:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .close:active {
    background: var(--mica-press);
  }
  .close:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .body {
    flex: 1 1 auto;
    min-height: 0;
    overflow: auto;
  }
  .body.padded {
    padding: var(--mica-space-4);
  }
  .foot {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--mica-space-2);
    padding: var(--mica-space-3) var(--mica-space-4);
    border-top: var(--mica-line-width) solid var(--mica-line);
  }
</style>
