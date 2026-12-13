<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Props = Omit<HTMLButtonAttributes, "children"> & {
    /** What dragging does, for screen readers. */
    label?: string;
    /** Only show on hover or focus of the nearest `.mica-drag-scope` ancestor. Always shown on touch screens. */
    reveal?: boolean;
  };

  let {
    label = "Drag to reorder",
    reveal = false,
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<button
  type="button"
  {...rest}
  class="drag-handle {className}"
  class:reveal
  data-drag-handle=""
  aria-label={label}
  title={label}
>
  <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true">
    {#each [2.5, 7, 11.5] as y (y)}
      <circle cx="3" cy={y} r="1.2" />
      <circle cx="7" cy={y} r="1.2" />
    {/each}
  </svg>
</button>

<style>
  .drag-handle {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: 16px;
    height: 22px;
    padding: 0;
    border: 0;
    border-radius: var(--mica-radius-xs);
    background: none;
    color: var(--mica-text-3);
    cursor: grab;
    touch-action: none;
  }
  .drag-handle:hover {
    background: var(--mica-hover);
    color: var(--mica-text-2);
  }
  .drag-handle:active {
    cursor: grabbing;
  }
  .drag-handle:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
  svg {
    fill: currentColor;
  }
  .reveal {
    opacity: 0;
    transition: opacity var(--mica-duration-fast) var(--mica-ease);
  }
  :global(.mica-drag-scope:hover) .reveal,
  .reveal:focus-visible {
    opacity: 1;
  }
  /* Touch screens can't hover, so the handle always shows there. */
  @media (hover: none) {
    .reveal {
      opacity: 1;
    }
  }
</style>
