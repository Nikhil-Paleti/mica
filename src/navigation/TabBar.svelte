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
  that switch panels in place, use Tabs (a WAI-ARIA tab list). Toasts at the
  bottom stack above it.
-->
<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { keepToastsClear } from "../feedback/toast.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > {
    tabs: Tab<T>[];
    /** The current tab. Bindable. */
    value?: T;
    /** 24 px icon for a tab. `selected` is true for the current one: draw it filled (`<Icon filled={selected}>`). */
    icon: Snippet<[Tab<T>, boolean]>;
    /** Name of the bar. */
    label?: string;
    /** An action on the right, e.g. New, drawn as a FAB. Name it with `actionLabel`. */
    action?: Snippet;
    /**
     * Fixed to the bottom of the screen (default). Off: sits in the layout.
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
  {@attach keepToastsClear}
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
    /* Material 3's navigation bar: 80 high on surface-container. Each tab
       is a 64x32 full-round indicator (secondary-container on the current
       one) holding a 24 icon, over a label-medium label. */
    .mica-tab-bar {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      background: var(--mica-surface-container);
      color: var(--mica-on-surface-variant);
    }
    .floating {
      position: fixed;
      right: 0;
      bottom: 0;
      left: 0;
      z-index: var(--mica-z-sticky);
      padding: 0 env(safe-area-inset-right) env(safe-area-inset-bottom)
        env(safe-area-inset-left);
    }
    /* In .mica-frame the bar stays 80 high: only the safe areas pad it. */
    :global(.mica-frame) > .mica-tab-bar {
      padding: 0 env(safe-area-inset-right) env(safe-area-inset-bottom)
        env(safe-area-inset-left);
    }
    .mica-tab-bar-tabs {
      display: flex;
      flex: 1;
      gap: var(--mica-space-2);
      min-width: 0;
    }
    .mica-tab-bar-tab {
      display: flex;
      flex: 1;
      flex-direction: column;
      align-items: center;
      gap: var(--mica-space-1);
      min-width: 0;
      height: var(--mica-tab-bar-height);
      padding: var(--mica-space-3) 0 var(--mica-space-4);
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .mica-tab-bar-tab:focus-visible {
      outline: none;
    }
    .mica-tab-bar-icon {
      position: relative;
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: var(--mica-space-16);
      height: var(--mica-space-8);
      border-radius: var(--mica-shape-full);
      transition: background-color var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .mica-tab-bar-icon :global(svg) {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .mica-tab-bar-tab:hover .mica-tab-bar-icon {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .mica-tab-bar-tab:active .mica-tab-bar-icon {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-tab-bar-tab:focus-visible .mica-tab-bar-icon {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-tab-bar-tab[aria-current="page"] .mica-tab-bar-icon {
      background: var(--mica-secondary-container);
      color: var(--mica-on-secondary-container);
    }
    .mica-tab-bar-tab[aria-current="page"]:hover .mica-tab-bar-icon {
      background: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-hover),
        var(--mica-secondary-container)
      );
    }
    .mica-tab-bar-tab[aria-current="page"]:active .mica-tab-bar-icon {
      background: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-pressed),
        var(--mica-secondary-container)
      );
    }
    .mica-tab-bar-label {
      max-width: 100%;
      overflow: hidden;
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-tab-bar-tab[aria-current="page"] .mica-tab-bar-label {
      color: var(--mica-on-surface);
      font-weight: var(--mica-weight-bold);
    }
    /* Material's badges: a 6 dot, or a 16-high count in label-small, in
       error, at the icon's top end. */
    .mica-tab-bar-badge {
      position: absolute;
      top: 2px;
      left: calc(50% + var(--mica-space-1));
      min-width: var(--mica-space-4);
      height: var(--mica-space-4);
      padding: 0 var(--mica-space-1);
      border-radius: var(--mica-shape-full);
      background: var(--mica-error);
      color: var(--mica-on-error);
      font: var(--mica-type-label-small);
      letter-spacing: var(--mica-tracking-label-small);
      text-align: center;
    }
    .mica-tab-bar-badge.dot {
      top: var(--mica-space-1);
      left: calc(50% + var(--mica-space-2));
      min-width: var(--mica-dot-sm);
      height: var(--mica-dot-sm);
      padding: 0;
    }
    .mica-tab-bar-action {
      flex: none;
      padding-right: var(--mica-space-4);
    }
    /* The action as Material's FAB: 56, primary-container, corner large,
       level 3. */
    .mica-tab-bar-action :global(button) {
      width: var(--mica-tab-bar-action);
      height: var(--mica-tab-bar-action);
      border-radius: var(--mica-shape-large);
      box-shadow: var(--mica-elevation-3);
    }
    .mica-tab-bar-action :global(button:not(:disabled)) {
      background: var(--mica-primary-container);
      color: var(--mica-on-primary-container);
    }
    .mica-tab-bar-action :global(button:not(:disabled):hover) {
      background: color-mix(
        in srgb,
        var(--mica-on-primary-container) var(--mica-state-hover),
        var(--mica-primary-container)
      );
    }
    .mica-tab-bar-action :global(button:not(:disabled):active) {
      background: color-mix(
        in srgb,
        var(--mica-on-primary-container) var(--mica-state-pressed),
        var(--mica-primary-container)
      );
    }
  }
</style>
