<script lang="ts">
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
          class="mica-toggle-group-item mica-touch-target"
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
          {#if iconOnly && item.icon}<Icon
              name={item.icon}
              filled={props["data-state"] === "on"}
            />{:else}
            <!-- A pressed segment shows Material's check, in place of its icon. -->
            {#if props["data-state"] === "on"}<Icon
                name="check"
                class="mica-toggle-group-check"
              />{:else if item.icon}<Icon name={item.icon} />{/if}
            <span>{item.label}</span>
          {/if}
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
      <div {...props} class={["mica-toggle-group", size, className]}>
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
      <div {...props} class={["mica-toggle-group", size, className]}>
        {@render buttons()}
      </div>
    {/snippet}
  </ToggleGroup.Root>
{/if}

<style>
  @layer mica {
    /* Material 3's segmented button: 40 high, a 1px outline around full
       corners, label-large, segments split by the outline. A pressed
       segment is secondary-container with its on-color and a check. */
    .mica-toggle-group {
      display: inline-flex;
      justify-self: start;
      width: fit-content;
      max-width: 100%;
      border: var(--mica-line-width) solid var(--mica-outline);
      border-radius: var(--mica-shape-full);
    }
    .mica-toggle-group-item {
      --segment-container: transparent;
      --segment-label: var(--mica-on-surface);
      --mica-icon-md: var(--mica-icon-button);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--mica-space-2);
      min-width: var(--mica-control-lg);
      height: calc(var(--mica-control-md) - 2 * var(--mica-line-width));
      padding: 0 var(--mica-space-3);
      border: 0;
      border-radius: 0;
      background: var(--segment-container);
      color: var(--segment-label);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-toggle-group-item:not(:first-child) {
      border-left: var(--mica-line-width) solid var(--mica-outline);
    }
    .mica-toggle-group-item:first-child {
      border-start-start-radius: var(--mica-shape-full);
      border-end-start-radius: var(--mica-shape-full);
      padding-left: var(--mica-space-4);
    }
    .mica-toggle-group-item:last-child {
      border-start-end-radius: var(--mica-shape-full);
      border-end-end-radius: var(--mica-shape-full);
      padding-right: var(--mica-space-4);
    }
    .sm .mica-toggle-group-item {
      min-width: var(--mica-control-md);
      height: calc(var(--mica-control-sm) - 2 * var(--mica-line-width));
      gap: var(--mica-space-1);
      padding: 0 var(--mica-space-2);
    }
    .sm .mica-toggle-group-item:first-child {
      padding-left: var(--mica-space-3);
    }
    .sm .mica-toggle-group-item:last-child {
      padding-right: var(--mica-space-3);
    }
    /* Always one row: labels are cut before the segments would wrap. */
    span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* On a phone, more than Material's five segments (weekdays, say) share
       the width and leave out the check, as SegmentedControl's fill does. */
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
    /* The narrowest phones: tighter segments, so labels stay whole. */
    @media (max-width: 359.98px) {
      .mica-toggle-group .mica-toggle-group-item {
        gap: var(--mica-space-1);
        padding: 0 var(--mica-space-2);
      }
    }
    .mica-toggle-group-item[data-state="on"] {
      --segment-container: var(--mica-secondary-container);
      --segment-label: var(--mica-on-secondary-container);
    }
    .mica-toggle-group-item:hover:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--segment-label) var(--mica-state-hover),
        var(--segment-container)
      );
    }
    .mica-toggle-group-item:active:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--segment-label) var(--mica-state-pressed),
        var(--segment-container)
      );
    }
    .mica-toggle-group-item:focus-visible {
      position: relative;
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-toggle-group-item:disabled {
      opacity: 1;
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .mica-toggle-group[data-disabled] {
      border-color: color-mix(
        in srgb,
        var(--mica-on-surface)
          calc(var(--mica-disabled-container-opacity) * 100%),
        transparent
      );
    }
  }
</style>
