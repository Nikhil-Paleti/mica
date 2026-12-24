<script lang="ts">
  import "../utils/touch-target.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";
  import Kbd from "../display/Kbd.svelte";
  import Icon from "../icons/Icon.svelte";
  import { listDrag } from "../lists/drag-context";

  interface Props extends Omit<
    HTMLLiAttributes,
    "class" | "children" | "onclick" | "ontoggle"
  > {
    /** The item's name. */
    label: string;
    /** A link. Without it the item is a button and needs `onclick`. */
    href?: string;
    onclick?: (event: MouseEvent) => void;
    /** The current page: highlighted and marked aria-current. */
    active?: boolean;
    /** Quieter, for a place kept but not in use now, such as a paused project. Its nested items keep their own look. */
    muted?: boolean;
    /**
     * 24 px icon, a progress ring or a color dot. Gets `active`: draw the
     * current page's icon filled, as Material does (`<Icon filled={active}>`).
     */
    icon?: Snippet<[boolean]>;
    /** A number on the right. 0 and undefined show nothing. */
    count?: number;
    /** A key hint on the right, e.g. "C" or ["⌘", "K"]. */
    hint?: string | string[];
    /** Anything else on the right, after the count. */
    end?: Snippet;
    /** Nested NavItems, shown indented under this one while `open`. */
    children?: Snippet;
    /** Whether the nested items show. Bindable, or keep it in the app with `ontoggle`. */
    open?: boolean;
    /**
     * Its key as a place to drop rows in a ListDrag: a row dropped on it,
     * open or folded, goes to `onmove` with this as `to`. Nested items with a
     * `dragId` are the rows of this group.
     */
    key?: string;
    /** For a nested item in a ListDrag: its id there, unlike any other in the list. Give it a `handle` too. */
    dragId?: string;
    /**
     * A DragHandle: how a `dragId` item moves from the keyboard. It shows in
     * the icon's place while it has focus, and only then: by pointer and touch
     * the whole item drags.
     */
    handle?: Snippet;
    /** Called when the fold arrow opens or closes the nested items. */
    ontoggle?: (open: boolean) => void;
    /** The fold arrow's name. Defaults to "Items in" and the label. */
    toggleLabel?: string;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLLIElement | null;
    class?: ClassValue;
  }

  let {
    label,
    href,
    onclick,
    active = false,
    muted = false,
    icon,
    count,
    hint,
    end,
    children,
    open = $bindable(false),
    ontoggle,
    toggleLabel,
    key,
    dragId,
    handle,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
  const uid = $props.id();
  const drag = listDrag();
  const dropping = $derived(key !== undefined && drag?.over === key);

  function toggle() {
    open = !open;
    ontoggle?.(open);
  }
</script>

{#snippet body()}
  {#if icon}<span class="mica-nav-item-icon" aria-hidden="true">
      {@render icon(active)}
    </span>{/if}
  <span class="mica-nav-item-label">{label}</span>
  {#if count}<span class="mica-nav-item-count">{count}</span>{/if}
  {#if hint}<Kbd keys={hint} />{/if}
  {#if end}{@render end()}{/if}
{/snippet}

{#snippet item()}
  {#if href !== undefined}
    <a
      class="mica-nav-item-item"
      class:active
      class:muted
      class:drop={dropping}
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
      class:muted
      class:drop={dropping}
      {onclick}
      aria-current={active ? "page" : undefined}
    >
      {@render body()}
    </button>
  {/if}
{/snippet}

<li
  {...rest}
  bind:this={ref}
  class={[
    "mica-nav-item",
    handle && "mica-reveal-scope",
    !icon && "no-icon",
    className,
  ]}
  data-drag-id={dragId}
  data-drop-group={children ? undefined : key}
>
  {#if handle}<span class="mica-nav-item-handle">{@render handle()}</span>{/if}
  {#if children}
    <div class="mica-nav-item-row" data-drop-group={key}>
      {@render item()}
      <button
        type="button"
        class="mica-nav-item-fold mica-touch-target"
        class:open
        aria-expanded={open}
        aria-controls="{uid}-children"
        aria-label={toggleLabel ?? `Items in ${label}`}
        onclick={toggle}
      >
        <Icon name="chevron-right" size="xl" />
      </button>
    </div>
    <ul
      id="{uid}-children"
      class="mica-nav-item-children"
      hidden={!open}
      {@attach key === undefined ? undefined : drag?.rows(key)}
    >
      {@render children()}
    </ul>
  {:else}
    {@render item()}
  {/if}
</li>

<style>
  @layer mica {
    /* Material 3's expanded navigation rail item: 56 high, a full-round
       indicator in secondary-container on the current page, label-large. */
    .mica-nav-item {
      position: relative;
      display: block;
      border-radius: calc(var(--mica-nav-item-height) / 2);
    }
    .mica-nav-item-item {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      width: 100%;
      height: var(--mica-nav-item-height);
      padding: 0 var(--mica-space-4);
      border: 0;
      border-radius: var(--mica-shape-full);
      --fill: transparent;
      background: var(--fill);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      text-align: left;
      text-decoration: none;
      cursor: pointer;
      transition: background-color var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .mica-nav-item-item:hover {
      --fill: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .mica-nav-item-item:active {
      --fill: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-nav-item-item.active {
      --fill: var(--mica-secondary-container);
      color: var(--mica-on-secondary-container);
    }
    .mica-nav-item-item.active:hover {
      --fill: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-hover),
        var(--mica-secondary-container)
      );
    }
    .mica-nav-item-item.active:active {
      --fill: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-pressed),
        var(--mica-secondary-container)
      );
    }
    /* A row dragged in a ListDrag over this item goes into it. */
    .mica-nav-item-item.drop {
      --fill: var(--mica-secondary-container);
      box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-primary);
      color: var(--mica-on-secondary-container);
    }
    .mica-nav-item-item:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset));
    }
    .mica-nav-item-icon {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    /* Lighter words and a faded icon: the words keep their contrast. */
    .muted:not(.active) {
      font-weight: var(--mica-weight-regular);
    }
    .muted:not(.active) .mica-nav-item-icon {
      opacity: var(--mica-muted-opacity);
    }
    .mica-nav-item-icon :global(svg:not([width])) {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    /* For the keyboard alone, since the whole item drags: it shows in the
       icon's place while it has focus, or before the label with no icon. */
    .mica-nav-item-handle {
      position: absolute;
      top: calc(var(--mica-nav-item-height) / 2);
      left: var(--mica-space-4);
      z-index: 1;
      display: flex;
      transform: translateY(-50%);
    }
    .no-icon > .mica-nav-item-handle {
      left: calc(-1 * var(--mica-space-3));
    }
    .mica-nav-item-handle:not(:focus-within) {
      opacity: 0;
      pointer-events: none;
    }
    .mica-nav-item-handle:focus-within
      ~ :is(.mica-nav-item-item, .mica-nav-item-row)
      .mica-nav-item-icon {
      visibility: hidden;
    }
    /* Picked up from the keyboard, the ListDrag's own look shows through. */
    .mica-nav-item-handle:has(:global([aria-pressed="true"]))
      + .mica-nav-item-item {
      background: none;
    }
    /* The dragged copy hangs under the pointer, clear of the item it is over. */
    :global(.mica-nav-item.mica-list-drag-flying) {
      border-radius: var(--mica-shape-full);
      translate: var(--mica-space-3) 75%;
    }
    .mica-nav-item-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-nav-item-row {
      position: relative;
    }
    /* Room on the right for the fold arrow, after any count or hint. */
    .mica-nav-item-row > .mica-nav-item-item {
      padding-right: var(--mica-space-12);
    }
    .mica-nav-item-fold {
      position: absolute;
      top: 50%;
      right: var(--mica-space-2);
      display: inline-grid;
      place-items: center;
      width: var(--mica-control-md);
      height: var(--mica-control-md);
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: none;
      color: var(--mica-on-surface-variant);
      cursor: pointer;
      transform: translateY(-50%);
    }
    .mica-nav-item-fold:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
    }
    .mica-nav-item-fold:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-nav-item-fold:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset));
    }
    .mica-nav-item-fold :global(.mica-icon) {
      transition: transform var(--mica-duration-short3)
        var(--mica-easing-standard);
    }
    .mica-nav-item-fold.open :global(.mica-icon) {
      transform: rotate(90deg);
    }
    /* Nested items step in under the parent's label. */
    .mica-nav-item-children {
      display: flex;
      flex-direction: column;
      margin: 0;
      padding: 0 0 0 var(--mica-space-4);
      list-style: none;
    }
    .mica-nav-item-children[hidden] {
      display: none;
    }
    /* Material's badge label text: label-large, on-surface-variant, or
       the indicator's on-color on the current page. */
    .mica-nav-item-count {
      flex: none;
      color: inherit;
      font-weight: var(--mica-weight-medium);
      font-variant-numeric: tabular-nums;
    }
    /* In a collapsed Sidebar, Material's rail item: 64 high, the icon in a
       56x32 indicator over the name, and the count a badge on it. */
    :global(.mica-sidebar.collapsed) {
      .mica-nav-item-fold,
      .mica-nav-item-children,
      .mica-nav-item-item
        > :global(
          :not(.mica-nav-item-icon, .mica-nav-item-label, .mica-nav-item-count)
        ) {
        display: none;
      }
      .mica-nav-item-item {
        flex-direction: column;
        justify-content: center;
        gap: var(--mica-space-1);
        height: auto;
        min-height: var(--mica-space-16);
        padding: 0;
        background: none;
        outline: none;
      }
      .mica-nav-item-icon {
        width: 56px;
        height: var(--mica-space-8);
        border-radius: var(--mica-shape-full);
        background: var(--fill);
      }
      .mica-nav-item-item:focus-visible .mica-nav-item-icon {
        outline: var(--mica-focus-outline);
        outline-offset: var(--mica-focus-offset);
      }
      .mica-nav-item-label {
        flex: none;
        max-width: 100%;
        color: var(--mica-on-surface-variant);
        font: var(--mica-type-label-medium);
        letter-spacing: var(--mica-tracking-label-medium);
        text-align: center;
        white-space: normal;
        overflow-wrap: anywhere;
      }
      .active .mica-nav-item-label {
        color: var(--mica-secondary);
      }
      .mica-nav-item-count {
        position: absolute;
        top: var(--mica-space-1);
        left: calc(50% + var(--mica-space-1));
        min-width: var(--mica-space-4);
        padding: 0 var(--mica-space-1);
        border-radius: var(--mica-shape-full);
        background: var(--mica-error);
        color: var(--mica-on-error);
        font: var(--mica-type-label-small);
        letter-spacing: var(--mica-tracking-label-small);
        text-align: center;
      }
    }
    /* No keyboard to press the hint on. */
    @media (hover: none) {
      .mica-nav-item-item > :global(.mica-kbd) {
        display: none;
      }
    }
  }
</style>
