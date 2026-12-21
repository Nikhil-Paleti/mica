<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Skeleton from "./Skeleton.svelte";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /** How many rows to show: about as many as will arrive, so the page doesn't jump. */
    count?: number;
    /** What sits before each row's text: an icon or avatar, or a media thumbnail. */
    leading?: "none" | "icon" | "media";
    /** A second, shorter line, for rows that have a description. */
    description?: boolean;
    /** A short piece at the end of the row, for a date or count. */
    end?: boolean;
    /** Same sizes as `ListRow`. */
    size?: "sm" | "md";
    /** What screen readers hear while it shows. */
    label?: string;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    count = 3,
    leading = "none",
    description = false,
    end = false,
    size = "md",
    label = "Loading",
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  /** Lines of different lengths read as text, not as a table of bars. */
  const widths = ["62%", "48%", "74%", "55%", "68%", "42%"];
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-skeleton-rows", size, className]}
  role="status"
>
  <span class="mica-visually-hidden">{label}</span>
  {#each { length: count }, i (i)}
    <div class="mica-skeleton-rows-row" aria-hidden="true">
      {#if leading === "icon"}
        <Skeleton shape="circle" />
      {:else if leading === "media"}
        <Skeleton shape="block" class="mica-skeleton-rows-media" />
      {/if}
      <div class="mica-skeleton-rows-main">
        <Skeleton width={widths[i % widths.length]} />
        {#if description}<Skeleton
            width="28%"
            class="mica-skeleton-rows-second"
          />{/if}
      </div>
      {#if end}<Skeleton width="3rem" class="mica-skeleton-rows-end" />{/if}
    </div>
  {/each}
</div>

<style>
  @layer mica {
    .mica-skeleton-rows-row {
      display: flex;
      align-items: center;
      gap: var(--mica-space-3);
      min-height: var(--mica-row);
      padding: 0 var(--mica-space-4);
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
      font: var(--mica-type-body-large);
    }
    .sm .mica-skeleton-rows-row {
      gap: 10px;
      min-height: var(--mica-row-sm);
      padding: 0 var(--mica-space-3);
    }
    .mica-skeleton-rows-main {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--mica-space-2);
      min-width: 0;
      padding: 12px 0;
    }
    .mica-skeleton-rows-main :global(.mica-skeleton-rows-second) {
      font: var(--mica-type-body-medium);
    }
    .mica-skeleton-rows-row :global(.mica-skeleton-rows-media) {
      width: 64px;
      height: 36px;
      margin: var(--mica-space-2) 0;
      border-radius: var(--mica-shape-small);
    }
    .mica-skeleton-rows-row :global(.mica-skeleton-rows-end) {
      font: var(--mica-type-body-medium);
    }
  }
</style>
