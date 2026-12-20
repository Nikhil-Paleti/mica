<script lang="ts" module>
  import type { Option } from "../utils/option";

  /** A tab: an `Option<T>` with a dot or number on its icon. */
  export interface Tab<T> extends Option<T> {
    /** A dot or number on the icon. */
    badge?: number | boolean;
  }
</script>

<!--
  A bottom bar of app sections: navigation, not a tab list. Each tab is a
  button in a named nav and the current one is aria-current="page", so Tab
  moves between them like links and arrow keys stay with the page. For tabs
  that switch panels in place, use Tabs (a WAI-ARIA tab list).
-->
<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > {
    tabs: Tab<T>[];
    /** The current tab. Bindable. */
    value?: T;
    /** 20 px icon for a tab. `selected` is true for the current one. */
    icon: Snippet<[Tab<T>, boolean]>;
    /** Name of the bar. */
    label?: string;
    /** A round action on the right, e.g. New. Name it with `actionLabel`. */
    action?: Snippet;
    /**
     * Floats above the page bottom (default). Off: sits in the layout.
     * Set straight in `.mica-frame` it always sits in the layout, under the
     * pages.
     */
    floating?: boolean;
    onchange?: (value: T) => void;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    tabs,
    value = $bindable(),
    icon,
    label = "Tabs",
    action,
    floating = true,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  function choose(tab: Tab<T>) {
    if (Object.is(tab.value, value)) return;
    value = tab.value;
    onchange?.(tab.value);
  }
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-tab-bar", className]}
  class:floating
>
  <nav class="mica-tab-bar-tabs" aria-label={label}>
    {#each tabs as tab, index (index)}
      {@const selected = Object.is(tab.value, value)}
      <button
        type="button"
        class="mica-tab-bar-tab"
        aria-current={selected ? "page" : undefined}
        onclick={() => choose(tab)}
      >
        <span class="mica-tab-bar-icon" aria-hidden="true">
          {@render icon(tab, selected)}
          {#if tab.badge}
            <span class="mica-tab-bar-badge" class:dot={tab.badge === true}>
              {tab.badge === true ? "" : tab.badge}
            </span>
          {/if}
        </span>
        <span class="mica-tab-bar-label">{tab.label}</span>
      </button>
    {/each}
  </nav>
  {#if action}<div class="mica-tab-bar-action">{@render action()}</div>{/if}
</div>

<style>
  @layer mica {
    .mica-tab-bar {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
    }
    .floating {
      position: fixed;
      right: max(var(--mica-space-3), env(safe-area-inset-right));
      bottom: max(var(--mica-space-3), env(safe-area-inset-bottom));
      left: max(var(--mica-space-3), env(safe-area-inset-left));
      z-index: var(--mica-z-sticky);
    }
    .mica-tab-bar-tabs {
      display: flex;
      flex: 1;
      min-width: 0;
      padding: var(--mica-space-1);
      border: var(--mica-line-width) solid var(--mica-glass-line);
      border-radius: var(--mica-radius-full);
      background: var(--mica-glass);
      -webkit-backdrop-filter: var(--mica-glass-filter);
      backdrop-filter: var(--mica-glass-filter);
      box-shadow: var(--mica-shadow-popover);
    }
    .mica-tab-bar-tab {
      display: flex;
      flex: 1;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      min-width: 0;
      height: var(--mica-tab-bar-height);
      padding: 0 var(--mica-space-1);
      border: 0;
      border-radius: var(--mica-radius-full);
      background: transparent;
      color: var(--mica-text-2);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--mica-duration-fast) var(--mica-ease),
        color var(--mica-duration-fast) var(--mica-ease);
    }
    .mica-tab-bar-tab[aria-current="page"] {
      background: var(--mica-press);
      color: var(--mica-app-accent-text);
    }
    .mica-tab-bar-tab:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: -2px;
    }
    .mica-tab-bar-icon {
      position: relative;
      display: inline-flex;
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
    }
    .mica-tab-bar-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-tab-bar-label {
      max-width: 100%;
      overflow: hidden;
      font: var(--mica-type-caption);
      font-weight: var(--mica-weight-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-tab-bar-badge {
      position: absolute;
      top: -4px;
      left: 12px;
      min-width: var(--mica-icon-md);
      height: var(--mica-icon-md);
      padding: 0 var(--mica-space-1);
      border: 2px solid var(--mica-raised);
      border-radius: var(--mica-radius-full);
      background: var(--mica-danger-solid);
      color: var(--mica-on-danger);
      font: var(--mica-weight-semibold) 10px / 12px var(--mica-font-sans);
      text-align: center;
    }
    .mica-tab-bar-badge.dot {
      top: -2px;
      left: 14px;
      min-width: 10px;
      height: 10px;
      padding: 0;
    }
    .mica-tab-bar-action {
      flex: none;
    }
    .mica-tab-bar-action :global(button) {
      width: var(--mica-tab-bar-action);
      height: var(--mica-tab-bar-action);
      border-radius: 50%;
      box-shadow: var(--mica-shadow-popover);
    }
  }
</style>
