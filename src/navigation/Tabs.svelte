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
                    {tab.label}
                    {#if tab.count !== undefined}
                      <span class="mica-tabs-count">{tab.count}</span>
                    {/if}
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
    .mica-tabs {
      display: grid;
      gap: var(--mica-space-4);
      min-width: 0;
    }
    .mica-tabs-list {
      display: inline-flex;
      justify-self: start;
      gap: 2px;
      max-width: 100%;
      overflow-x: auto;
      padding: var(--mica-space-1);
      border-radius: var(--mica-radius-md);
      background: color-mix(in srgb, var(--mica-text) 8%, transparent);
      box-shadow: var(--mica-shadow-mini-inset);
      scrollbar-width: none;
    }
    .mica-tabs-list.fill {
      display: flex;
      justify-self: stretch;
    }
    .fill .mica-tabs-tab {
      flex: 1;
    }
    .mica-tabs-tab {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: calc(var(--mica-control-md) - 8px);
      padding: 0 var(--mica-space-3);
      border: 0;
      border-radius: 7px;
      background: transparent;
      color: var(--mica-text-2);
      font: var(--mica-type-label);
      font-size: var(--mica-font-size-md);
      font-weight: var(--mica-weight-semibold);
      line-height: 1;
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--mica-duration-fast) var(--mica-ease),
        color var(--mica-duration-fast) var(--mica-ease);
    }
    .mica-tabs-tab:hover:not(:disabled, [data-state="active"]) {
      color: var(--mica-text);
    }
    .mica-tabs-tab[data-state="active"] {
      background: light-dark(var(--mica-raised), var(--mica-muted));
      box-shadow: var(--mica-shadow-mini);
      color: var(--mica-text);
    }
    .mica-tabs-tab:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    .mica-tabs-tab:disabled {
      color: var(--mica-text-disabled);
      cursor: not-allowed;
    }
    .mica-tabs-count {
      color: var(--mica-text-3);
      font-weight: var(--mica-weight-medium);
      font-variant-numeric: tabular-nums;
    }
    .mica-tabs-panel {
      min-width: 0;
      outline: none;
    }
    .mica-tabs-panel:focus-visible {
      border-radius: var(--mica-radius-sm);
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
  }
</style>
