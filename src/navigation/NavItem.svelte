<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";
  import Kbd from "../display/Kbd.svelte";

  interface Props extends Omit<
    HTMLLiAttributes,
    "class" | "children" | "onclick"
  > {
    /** The item's name. */
    label: string;
    /** A link. Without it the item is a button and needs `onclick`. */
    href?: string;
    onclick?: (event: MouseEvent) => void;
    /** The current page: highlighted and marked aria-current. */
    active?: boolean;
    /** 16 px icon, a progress ring or a color dot. */
    icon?: Snippet;
    /** A number on the right. 0 and undefined show nothing. */
    count?: number;
    /** A key hint on the right, e.g. "C" or ["⌘", "K"]. */
    hint?: string | string[];
    /** Anything else on the right, after the count. */
    end?: Snippet;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLLIElement | null;
    class?: ClassValue;
  }

  let {
    label,
    href,
    onclick,
    active = false,
    icon,
    count,
    hint,
    end,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
</script>

{#snippet body()}
  {#if icon}<span class="mica-nav-item-icon" aria-hidden="true">
      {@render icon()}
    </span>{/if}
  <span class="mica-nav-item-label">{label}</span>
  {#if count}<span class="mica-nav-item-count">{count}</span>{/if}
  {#if hint}<Kbd keys={hint} />{/if}
  {#if end}{@render end()}{/if}
{/snippet}

<li {...rest} bind:this={ref} class={["mica-nav-item", className]}>
  {#if href !== undefined}
    <a
      class="mica-nav-item-item"
      class:active
      {href}
      {onclick}
      aria-current={active ? "page" : undefined}
    >
      {@render body()}
    </a>
  {:else}
    <button
      type="button"
      class="mica-nav-item-item"
      class:active
      {onclick}
      aria-current={active ? "page" : undefined}
    >
      {@render body()}
    </button>
  {/if}
</li>

<style>
  @layer mica {
    .mica-nav-item {
      display: block;
    }
    .mica-nav-item-item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      height: var(--mica-row);
      padding: 0 var(--mica-space-2) 0 10px;
      border: 0;
      border-radius: var(--mica-radius-sm);
      background: transparent;
      color: var(--mica-text);
      font: var(--mica-type-body);
      text-align: left;
      text-decoration: none;
      cursor: pointer;
      transition: background-color var(--mica-duration-fast) var(--mica-ease);
    }
    .mica-nav-item-item:hover {
      background: var(--mica-hover);
    }
    .mica-nav-item-item.active {
      background: var(--mica-press);
      font-weight: var(--mica-weight-medium);
    }
    .mica-nav-item-item.active .mica-nav-item-icon {
      color: var(--mica-app-accent-text);
    }
    .mica-nav-item-item:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: -2px;
    }
    .mica-nav-item-icon {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
      color: var(--mica-text-2);
    }
    .mica-nav-item-icon :global(svg:not([width])) {
      width: 100%;
      height: 100%;
    }
    .mica-nav-item-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-nav-item-count {
      flex: none;
      color: var(--mica-text-3);
      font: var(--mica-type-small);
      font-variant-numeric: tabular-nums;
    }
  }
</style>
