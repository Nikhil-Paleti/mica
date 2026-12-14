<script lang="ts" module>
  import type { IconName } from "../icons/icons";

  export interface ToggleItem {
    value: string;
    /** Visible text, or with `icon` and `iconOnly`, the accessible name. */
    label: string;
    icon?: IconName;
    disabled?: boolean;
  }
</script>

<script lang="ts">
  import { ToggleGroup } from "bits-ui";
  import Icon from "../icons/Icon.svelte";

  interface Props {
    items: ToggleItem[];
    /**
     * Pressed item: a string (one at a time; "" when none), or an array
     * to let several be pressed. Bindable.
     */
    value: string | string[];
    /** Name of the group, for screen readers ("Text alignment"). */
    label: string;
    /** Show only the icons; labels still name the buttons. */
    iconOnly?: boolean;
    size?: "sm" | "md";
    disabled?: boolean;
    onchange?: (value: string | string[]) => void;
    class?: string;
  }

  let {
    items,
    value = $bindable(),
    label,
    iconOnly = false,
    size = "md",
    disabled = false,
    onchange,
    class: className = "",
  }: Props = $props();

  function set(next: string | string[]) {
    value = next;
    onchange?.(next);
  }
</script>

{#snippet buttons()}
  {#each items as item (item.value)}
    <ToggleGroup.Item value={item.value} disabled={item.disabled}>
      {#snippet child({ props })}
        <button
          {...props}
          class="item"
          class:icon-only={iconOnly && item.icon}
          aria-label={iconOnly && item.icon ? item.label : undefined}
          onkeydown={(event) => {
            // Arrows move within the group, not app shortcuts.
            if (event.key.startsWith("Arrow")) event.stopPropagation();
            (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(
              event,
            );
          }}
        >
          {#if item.icon}<Icon
              name={item.icon}
              size={size === "sm" ? "sm" : "md"}
            />{/if}
          {#if !(iconOnly && item.icon)}<span>{item.label}</span>{/if}
        </button>
      {/snippet}
    </ToggleGroup.Item>
  {/each}
{/snippet}

{#if Array.isArray(value)}
  <ToggleGroup.Root
    type="multiple"
    {value}
    onValueChange={set}
    {disabled}
    loop
    aria-label={label}
  >
    {#snippet child({ props })}
      <div {...props} class="mica-toggle-group toggle-group {size} {className}">
        {@render buttons()}
      </div>
    {/snippet}
  </ToggleGroup.Root>
{:else}
  <ToggleGroup.Root
    type="single"
    {value}
    onValueChange={set}
    {disabled}
    loop
    aria-label={label}
  >
    {#snippet child({ props })}
      <div {...props} class="mica-toggle-group toggle-group {size} {className}">
        {@render buttons()}
      </div>
    {/snippet}
  </ToggleGroup.Root>
{/if}

<style>
  .toggle-group {
    display: inline-flex;
    justify-self: start;
    width: fit-content;
    flex-wrap: wrap;
    gap: 2px;
    max-width: 100%;
    padding: 3px;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-md);
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-mini);
  }
  .item {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: calc(var(--mica-control-md) - 8px);
    padding: 0 var(--mica-space-3);
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--mica-text-2);
    font: var(--mica-type-label);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--mica-duration-fast) var(--mica-ease),
      color var(--mica-duration-fast) var(--mica-ease),
      transform var(--mica-duration-fast) var(--mica-ease);
  }
  .sm .item {
    height: calc(var(--mica-control-sm) - 8px);
    padding: 0 var(--mica-space-2);
    font-size: var(--mica-font-size-sm);
  }
  .icon-only {
    width: calc(var(--mica-control-md) - 8px);
    padding: 0;
  }
  .sm .icon-only {
    width: calc(var(--mica-control-sm) - 8px);
  }
  .item:hover:not(:disabled) {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .item[data-state="on"] {
    background: var(--mica-muted);
    color: var(--mica-text);
  }
  .item:active:not(:disabled) {
    transform: scale(var(--mica-press-scale));
  }
  .item:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
  .item:disabled {
    color: var(--mica-text-disabled);
    cursor: not-allowed;
  }
</style>
