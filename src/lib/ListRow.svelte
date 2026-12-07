<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** The row's main text. It becomes the link or button that opens the row. */
    children: Snippet;
    /** Opens the row as a link. */
    href?: string;
    /** Opens the row. With neither href nor onclick the row is static. */
    onclick?: (event: MouseEvent) => void;
    /** Keys pressed while the row's link or button has focus. */
    onkeydown?: (event: KeyboardEvent) => void;
    /** The row the keyboard is on, or the open one: highlighted, marked aria-current. */
    selected?: boolean;
    /** Before the text: a checkbox, status icon or key. Controls here stay pressable. */
    leading?: Snippet;
    /** Right side: labels, dates, avatars, a menu. Controls here stay pressable. */
    end?: Snippet;
    /** A second, quieter line under the text. */
    description?: Snippet;
    /** Faded, e.g. a finished task in a list of open ones. */
    muted?: boolean;
    size?: "sm" | "md";
    /** Attributes for the row element, e.g. data ids for the app. */
    class?: string;
    /** Inline style for the row element, e.g. custom properties. */
    style?: string;
    id?: string;
  }

  let {
    children,
    href,
    onclick,
    onkeydown,
    selected = false,
    leading,
    end,
    description,
    muted = false,
    size = "md",
    class: className = "",
    style,
    id,
  }: Props = $props();
</script>

<li
  {id}
  {style}
  class="list-row {size} {className}"
  class:selected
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
        aria-current={selected || undefined}
      >
        {@render children()}
      </a>
    {:else if onclick}
      <button
        type="button"
        class="text open"
        {onclick}
        {onkeydown}
        aria-current={selected || undefined}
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
    min-height: 38px;
    padding: 0 var(--mica-space-4);
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    color: var(--mica-text);
    font: var(--mica-type-body);
  }
  .sm {
    gap: 10px;
    min-height: var(--mica-row);
    padding: 0 var(--mica-space-3);
  }
  .interactive:hover {
    background: var(--mica-hover);
  }
  .selected {
    background: var(--mica-accent-soft);
  }
  .selected.interactive:hover {
    background: var(--mica-accent-soft);
  }
  .selected::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: var(--mica-line-width-strong);
    background: var(--mica-accent);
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
  .description {
    overflow: hidden;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
