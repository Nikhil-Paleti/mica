<!--
  Internal: a row's main text, and the link or button that opens the row.
  The link or button covers the whole row (the row element is the nearest
  positioned box); whatever sits above it (leading, end, other cells) stays
  pressable. Without href or onclick it is plain text. Not exported from mica.
-->
<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    children: Snippet;
    href?: string;
    onclick?: (event: MouseEvent) => void;
    onkeydown?: (event: KeyboardEvent) => void;
    /** A Menu's or Popover's trigger props, for the button. */
    trigger?: Record<string, unknown>;
    /** Marks the link or button `aria-current`. */
    current?: boolean;
    /** Quieter text, for a muted row. */
    muted?: boolean;
  }

  let { children, href, onclick, onkeydown, trigger, current, muted }: Props =
    $props();
</script>

{#if href !== undefined}
  <a
    class="mica-row-open-text open"
    class:muted
    {href}
    {onclick}
    {onkeydown}
    aria-current={current || undefined}
  >
    {@render children()}
  </a>
{:else if onclick || trigger}
  <button
    type="button"
    {onclick}
    {onkeydown}
    {...trigger}
    class="mica-row-open-text open"
    class:muted
    aria-current={current || undefined}
  >
    {@render children()}
  </button>
{:else}
  <span class="mica-row-open-text" class:muted>{@render children()}</span>
{/if}

<style>
  @layer mica {
    .mica-row-open-text {
      overflow: hidden;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      text-align: left;
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .muted {
      color: var(--mica-on-surface-variant);
    }
    .open {
      cursor: pointer;
      outline: none;
    }
    /* The link or button covers the whole row; what sits above it stays pressable. */
    .open::after {
      content: "";
      position: absolute;
      inset: 0;
    }
    .open:focus-visible::after {
      border-radius: var(--mica-shape-large);
      outline: var(--mica-focus-outline);
      outline-offset: calc(
        -1 * var(--mica-focus-offset) - var(--mica-line-width)
      );
    }
    /* A field in the row (renaming in place) keeps its focus ring. */
    /* prettier-ignore */
    .mica-row-open-text:global(:has(input, textarea, select, [contenteditable])) {
      overflow: visible;
    }
    /* Quiet fields for the text: in a line, with any words between them. */
    .mica-row-open-text:has(> :global(.mica-field-box.quiet)) {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      column-gap: var(--mica-space-2);
      /* Their see-through borders take no height. */
      margin: calc(-1 * var(--mica-line-width)) 0;
      overflow: visible;
    }
  }
</style>
