<script lang="ts" module>
  import type { Option } from "../utils/option";

  /** A tab: an `Option` whose `value` is a stable id ("overview"), with a count. */
  export interface TabItem extends Option<string> {
    /** A count after the label. */
    count?: number;
  }
</script>

<script lang="ts">
  import { Tabs } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > {
    tabs: TabItem[];
    /** The current tab's value. Bindable. Defaults to the first tab. */
    value?: string;
    /** Name of the tab list, for screen readers ("Issue sections"). */
    label: string;
    /** The panel for a tab. Only the current tab's panel is rendered. */
    panel: Snippet<[string]>;
    /** "fill" stretches the list to its container. */
    width?: "fit" | "fill";
    /** Arrow keys move focus only; Enter or Space switches (default: arrows switch). */
    manual?: boolean;
    onchange?: (value: string) => void;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    tabs,
    value = $bindable(),
    label,
    panel,
    width = "fit",
    manual = false,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const current = $derived(value ?? tabs[0]?.value ?? "");
</script>

<Tabs.Root
  {...rest as Tabs.RootProps}
  bind:ref
  value={current}
  onValueChange={(next) => {
    value = next;
    onchange?.(next);
  }}
  activationMode={manual ? "manual" : "automatic"}
  loop
>
  {#snippet child({ props })}
    <div {...props} class={["mica-tabs", className]}>
      <Tabs.List aria-label={label}>
        {#snippet child({ props })}
          <div {...props} class="mica-tabs-list" class:fill={width === "fill"}>
            {#each tabs as tab (tab.value)}
              <Tabs.Trigger value={tab.value} disabled={tab.disabled}>
                {#snippet child({ props })}
                  <button
                    {...props}
                    class="mica-tabs-tab"
                    onkeydown={(event) => {
                      // Arrows, Home and End move between tabs, not app shortcuts.
                      if (
                        ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                          event.key,
                        )
                      )
                        event.stopPropagation();
                      (
                        props.onkeydown as
                          ((e: KeyboardEvent) => void) | undefined
                      )?.(event);
                    }}
                  >
                    <span class="mica-tabs-tab-content">
                      {tab.label}
                      {#if tab.count !== undefined}
                        <span class="mica-tabs-count">{tab.count}</span>
                      {/if}
                    </span>
                  </button>
                {/snippet}
              </Tabs.Trigger>
            {/each}
          </div>
        {/snippet}
      </Tabs.List>
      {#each tabs as tab (tab.value)}
        <Tabs.Content value={tab.value}>
          {#snippet child({ props })}
            {#if tab.value === current}
              <div {...props} class="mica-tabs-panel">
                {@render panel(tab.value)}
              </div>
            {/if}
          {/snippet}
        </Tabs.Content>
      {/each}
    </div>
  {/snippet}
</Tabs.Root>

<style>
  @layer mica {
    /* Material 3's primary tabs: 48 high, title-small, the current tab in
       primary with a 3px indicator under its label, over a full-width
       divider. */
    .mica-tabs {
      display: grid;
      gap: var(--mica-space-4);
      min-width: 0;
    }
    .mica-tabs-list {
      display: flex;
      max-width: 100%;
      overflow-x: auto;
      border-bottom: var(--mica-line-width) solid
        var(--mica-surface-container-highest);
      scrollbar-width: none;
    }
    .fill .mica-tabs-tab {
      flex: 1;
    }
    .mica-tabs-tab {
      display: inline-flex;
      flex: none;
      justify-content: center;
      height: var(--mica-control-lg);
      padding: 0 var(--mica-space-4);
      border: 0;
      background: transparent;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-tabs-tab:hover:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-on-surface);
    }
    .mica-tabs-tab:active:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-tabs-tab[data-state="active"] {
      color: var(--mica-primary);
    }
    .mica-tabs-tab[data-state="active"]:hover:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--mica-primary) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-primary);
    }
    .mica-tabs-tab[data-state="active"]:active:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--mica-primary) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-tabs-tab:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset) - 1px);
    }
    .mica-tabs-tab:disabled {
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    /* The label and count, as wide as the indicator under them. */
    .mica-tabs-tab-content {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-2);
      height: 100%;
    }
    .mica-tabs-tab[data-state="active"] .mica-tabs-tab-content::after {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 3px;
      border-radius: 3px 3px 0 0;
      background: var(--mica-primary);
      content: "";
    }
    .mica-tabs-count {
      color: var(--mica-on-surface-variant);
      font-variant-numeric: tabular-nums;
    }
    .mica-tabs-tab:disabled .mica-tabs-count {
      color: inherit;
    }
    .mica-tabs-panel {
      min-width: 0;
      outline: none;
    }
    .mica-tabs-panel:focus-visible {
      border-radius: var(--mica-shape-extra-small);
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
  }
</style>
