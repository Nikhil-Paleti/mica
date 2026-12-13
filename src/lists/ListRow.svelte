<script lang="ts">
  import type { Snippet } from "svelte";

  type DataAttributes = {
    [key: `data-${string}`]: string | number | boolean | null | undefined;
  };

  type Props = DataAttributes & {
    /** The row's main text. It becomes the link or button that opens the row. */
    children: Snippet;
    /** Opens the row as a link. */
    href?: string;
    /** Opens the row. With neither href nor onclick the row is static. */
    onclick?: (event: MouseEvent) => void;
    /** Keys pressed while the row's link or button has focus. */
    onkeydown?: (event: KeyboardEvent) => void;
    /** The row the keyboard is on, or one of several picked: a soft accent fill. */
    selected?: boolean;
    /**
     * The row that is open now (in a side panel, or the page you're on):
     * a bar on the left and `aria-current`. Left out, `selected` still marks the
     * row current as it did before 0.4 (deprecated: pass `current`).
     */
    current?: boolean;
    /** Before the text: a checkbox, status icon or key. Controls here stay pressable. */
    leading?: Snippet;
    /** Right side: labels, dates, avatars, a menu. Controls here stay pressable. */
    end?: Snippet;
    /** A second, quieter line under the text. */
    description?: Snippet;
    /** Faded, e.g. a finished task in a list of open ones. */
    muted?: boolean;
    size?: "sm" | "md";
    /** Classes for the row element. `data-*` attributes pass through to it too. */
    class?: string;
    /** Inline style for the row element, e.g. custom properties. */
    style?: string;
    id?: string;
  };

  let {
    children,
    href,
    onclick,
    onkeydown,
    selected = false,
    current,
    leading,
    end,
    description,
    muted = false,
    size = "md",
    class: className = "",
    style,
    id,
    ...data
  }: Props = $props();

  const isCurrent = $derived(current ?? selected);
</script>

<li
  {...data}
  {id}
  {style}
  class="mica-list-row list-row {size} {className}"
  class:selected
  class:current={isCurrent}
  class:muted
  class:interactive={href !== undefined || !!onclick}
>
  {#if leading}<span class="leading">{@render leading()}</span>{/if}
  <span class="main">
    {#if href !== undefined}
      <a
        class="text open"
        {href}
        {onclick}
        {onkeydown}
        aria-current={isCurrent || undefined}
      >
        {@render children()}
      </a>
    {:else if onclick}
      <button
        type="button"
        class="text open"
        {onclick}
        {onkeydown}
        aria-current={isCurrent || undefined}
      >
        {@render children()}
      </button>
    {:else}
      <span class="text">{@render children()}</span>
    {/if}
    {#if description}<span class="description">
        {@render description()}
      </span>{/if}
  </span>
  {#if end}<span class="end">{@render end()}</span>{/if}
</li>

<style>
  .list-row {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--mica-space-3);
    min-height: var(--mica-row);
    padding: 0 var(--mica-space-4);
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    color: var(--mica-text);
    font: var(--mica-type-body);
  }
  .sm {
    gap: 10px;
    min-height: var(--mica-row-sm);
    padding: 0 var(--mica-space-3);
  }
  .interactive:hover {
    background: var(--mica-hover);
  }
  .selected,
  .current {
    background: var(--mica-app-accent-soft);
  }
  .selected.interactive:hover,
  .current.interactive:hover {
    background: var(--mica-app-accent-soft);
  }
  .current::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: var(--mica-line-width-strong);
    background: var(--mica-app-accent);
  }
  .muted .text {
    color: var(--mica-text-3);
  }
  .leading,
  .end {
    position: relative;
    z-index: 1;
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--mica-space-2);
  }
  .end {
    margin-left: auto;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
  }
  .main {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    padding: 7px 0;
  }
  .text {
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
  .open {
    cursor: pointer;
    outline: none;
  }
  /* The link or button covers the whole row; leading and end sit above it. */
  .open::after {
    content: "";
    position: absolute;
    inset: 0;
  }
  .open:focus-visible::after {
    outline: var(--mica-focus-outline);
    outline-offset: -2px;
  }
  /* A field in the row (renaming in place) keeps its focus ring. */
  .text:global(:has(input, textarea, select, [contenteditable])) {
    overflow: visible;
  }
  .main:global(:has(input, textarea, select, [contenteditable])) {
    padding: 5px 0;
  }
  .description {
    overflow: hidden;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
