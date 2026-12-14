<script lang="ts">
  import { Collapsible } from "bits-ui";
  import type { Snippet } from "svelte";
  import ProgressCount from "../charts/ProgressCount.svelte";

  interface Props {
    /** How many sub-items are done. */
    done: number;
    /** How many there are. */
    total: number;
    /** What the sub-items are, for screen readers ("Sub-tasks of WRK-4"). */
    label: string;
    /** Whether the list shows. Bindable. */
    open?: boolean;
    /** The sub-items, shown under the bar when open: ListRows with size "sm". */
    children?: Snippet;
    ontoggle?: (open: boolean) => void;
    class?: string;
  }

  let {
    done,
    total,
    label,
    open = $bindable(false),
    children,
    ontoggle,
    class: className = "",
  }: Props = $props();
</script>

<div class="mica-card-disclosure disclosure {className}" data-no-drag>
  {#if children}
    <Collapsible.Root bind:open onOpenChange={(next) => ontoggle?.(next)}>
      <Collapsible.Trigger>
        {#snippet child({ props })}
          <button
            {...props}
            class="bar"
            aria-label="{label}: {done} of {total} done"
          >
            <ProgressCount {done} {total} {label} format="long" width="fill" />
            <svg
              class="chevron"
              class:open
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="M6 4l4 4-4 4" />
            </svg>
          </button>
        {/snippet}
      </Collapsible.Trigger>
      <Collapsible.Content>
        {#snippet child({ props, open: shown })}
          {#if shown}
            <ul {...props} class="items" aria-label={label}>
              {@render children()}
            </ul>
          {/if}
        {/snippet}
      </Collapsible.Content>
    </Collapsible.Root>
  {:else}
    <div class="bar">
      <ProgressCount {done} {total} {label} format="long" width="fill" />
    </div>
  {/if}
</div>

<style>
  .disclosure {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    width: calc(100% + 2 * 6px);
    margin: 0 -6px;
    padding: var(--mica-space-1) 6px;
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  button.bar {
    cursor: pointer;
  }
  button.bar:hover {
    background: var(--mica-hover);
  }
  .chevron {
    flex: none;
    width: var(--mica-icon-sm);
    height: var(--mica-icon-sm);
    fill: none;
    stroke: var(--mica-text-3);
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: var(--mica-icon-stroke);
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
  .chevron.open {
    transform: rotate(90deg);
  }
  .items {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: var(--mica-space-1) 0 0;
    padding: 6px 0 0;
    border-top: var(--mica-line-width) solid var(--mica-line);
    list-style: none;
  }
  /* Rows inside a card: no dividers, tight padding, rounded hover. */
  .items :global(li.list-row) {
    min-height: var(--mica-row);
    margin: 0 -6px;
    padding: 0 6px;
    gap: var(--mica-space-2);
    border-bottom: 0;
    border-radius: var(--mica-radius-sm);
  }
  .items :global(li.list-row .main) {
    padding: 4px 0;
  }
</style>
