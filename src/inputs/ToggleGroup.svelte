<script lang="ts">
  import "../utils/segments.css";
  import "../utils/touch-target.css";
  import type { Option } from "../utils/option";
  import { ToggleGroup } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > & {
    items: Option[];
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
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  };

  let {
    items,
    value = $bindable(),
    label,
    iconOnly = false,
    size = "md",
    disabled = false,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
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
          class="mica-toggle-group-item mica-segment mica-touch-target"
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
          <!-- Pressed, its icon fills; with no icon it shows a check. -->
          {#if item.icon}<Icon
              name={item.icon}
              filled={props["data-state"] === "on"}
            />{:else if props["data-state"] === "on"}<Icon
              name="check"
              class="mica-toggle-group-check"
            />{/if}
          {#if !(iconOnly && item.icon)}<span>{item.label}</span>{/if}
        </button>
      {/snippet}
    </ToggleGroup.Item>
  {/each}
{/snippet}

{#if Array.isArray(value)}
  <ToggleGroup.Root
    {...rest as ToggleGroup.RootProps}
    bind:ref
    type="multiple"
    {value}
    onValueChange={set}
    {disabled}
    loop
    aria-label={label}
  >
    {#snippet child({ props })}
      <div
        {...props}
        class={["mica-toggle-group mica-segments", size, className]}
      >
        {@render buttons()}
      </div>
    {/snippet}
  </ToggleGroup.Root>
{:else}
  <ToggleGroup.Root
    {...rest as ToggleGroup.RootProps}
    bind:ref
    type="single"
    {value}
    onValueChange={set}
    {disabled}
    loop
    aria-label={label}
  >
    {#snippet child({ props })}
      <div
        {...props}
        class={["mica-toggle-group mica-segments", size, className]}
      >
        {@render buttons()}
      </div>
    {/snippet}
  </ToggleGroup.Root>
{/if}

<style>
  @layer mica {
    .mica-toggle-group {
      justify-self: start;
      width: fit-content;
    }
    /* On a phone, more than five (weekdays, say) share the width and leave
       out the check, as SegmentedControl's fill does. */
    @media (max-width: 639.98px) {
      .mica-toggle-group:has(> :global(:nth-child(6))) {
        display: flex;
        width: 100%;
      }
      .mica-toggle-group:has(> :global(:nth-child(6))) .mica-toggle-group-item {
        flex: 1;
        min-width: 0;
        padding: 0;
      }
      .mica-toggle-group:has(> :global(:nth-child(6)))
        :global(.mica-toggle-group-check) {
        display: none;
      }
    }
  }
</style>
