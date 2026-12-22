<script lang="ts">
  import { Collapsible } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import ProgressCount from "../charts/ProgressCount.svelte";
  import Icon from "../icons/Icon.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "ontoggle"
  > {
    /** How many sub-items are done. */
    done: number;
    /** How many there are. */
    total: number;
    /** What the sub-items are, for screen readers ("Sub-tasks of ENG-4"). */
    label: string;
    /** Whether the list shows. Bindable. */
    open?: boolean;
    /** The sub-items, shown under the bar when open: ListRows with size "sm". */
    children?: Snippet;
    ontoggle?: (open: boolean) => void;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    done,
    total,
    label,
    open = $bindable(false),
    children,
    ontoggle,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-card-disclosure", className]}
  data-no-drag
>
  {#if children}
    <Collapsible.Root bind:open onOpenChange={(next) => ontoggle?.(next)}>
      <Collapsible.Trigger>
        {#snippet child({ props })}
          <button
            {...props}
            class="mica-card-disclosure-bar"
            aria-label="{label}: {done} of {total} done"
          >
            <ProgressCount
              value={done}
              max={total}
              {label}
              format="long"
              width="fill"
            />
            <Icon
              name="chevron-right"
              size="sm"
              class={open
                ? "mica-card-disclosure-chevron open"
                : "mica-card-disclosure-chevron"}
            />
          </button>
        {/snippet}
      </Collapsible.Trigger>
      <Collapsible.Content>
        {#snippet child({ props, open: shown })}
          {#if shown}
            <ul
              {...props}
              class="mica-card-disclosure-items"
              aria-label={label}
            >
              {@render children()}
            </ul>
          {/if}
        {/snippet}
      </Collapsible.Content>
    </Collapsible.Root>
  {:else}
    <div class="mica-card-disclosure-bar">
      <ProgressCount
        value={done}
        max={total}
        {label}
        format="long"
        width="fill"
      />
    </div>
  {/if}
</div>

<style>
  @layer mica {
    .mica-card-disclosure {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
    }
    .mica-card-disclosure-bar {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      width: calc(100% + 2 * 6px);
      margin: 0 -6px;
      padding: var(--mica-space-1) 6px;
      border: 0;
      border-radius: var(--mica-shape-extra-small);
      background: none;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      text-align: left;
    }
    button.mica-card-disclosure-bar {
      cursor: pointer;
    }
    button.mica-card-disclosure-bar:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    button.mica-card-disclosure-bar:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-card-disclosure-bar :global(.mica-card-disclosure-chevron) {
      color: var(--mica-on-surface-variant);
      transition: transform var(--mica-duration-short4)
        var(--mica-easing-standard);
    }
    .mica-card-disclosure-bar :global(.mica-card-disclosure-chevron.open) {
      transform: rotate(90deg);
    }
    .mica-card-disclosure-items {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin: var(--mica-space-1) 0 0;
      padding: 6px 0 0;
      border-top: var(--mica-line-width) solid var(--mica-outline-variant);
      list-style: none;
    }
    /* Rows inside a card: no fill of their own, tight padding. */
    .mica-card-disclosure-items :global(li.mica-list-row) {
      --mica-list-item-container: transparent;
      min-height: var(--mica-row);
      margin: 0 -6px;
      padding: 0 6px;
      gap: var(--mica-space-2);
      border-radius: var(--mica-shape-extra-small);
    }
    .mica-card-disclosure-items :global(li.mica-list-row .mica-list-row-main) {
      padding: 4px 0;
    }
  }
</style>
