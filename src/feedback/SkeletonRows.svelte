<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import ListRow from "../lists/ListRow.svelte";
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
  <!-- Real ListRows with bones in them, so both are always the same size. -->
  <ul class="mica-skeleton-rows-list" aria-hidden="true">
    {#each { length: count }, i (i)}
      <ListRow
        {size}
        class="mica-skeleton-rows-row"
        leading={leading === "none" ? undefined : lead}
        description={description ? second : undefined}
        end={end ? last : undefined}
      >
        <Skeleton width={widths[i % widths.length]} />
      </ListRow>
    {/each}
  </ul>
</div>

{#snippet lead()}
  {#if leading === "icon"}
    <Skeleton shape="circle" />
  {:else}
    <Skeleton shape="block" class="mica-skeleton-rows-media" />
  {/if}
{/snippet}
{#snippet second()}<Skeleton
    width="28%"
    class="mica-skeleton-rows-second"
  />{/snippet}
{#snippet last()}<Skeleton
    width="3rem"
    class="mica-skeleton-rows-end"
  />{/snippet}

<style>
  @layer mica {
    .mica-skeleton-rows-list {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    /* Each bone sits in the middle of the line of text it stands for. */
    .mica-skeleton-rows-list :global(.mica-skeleton.text) {
      margin-block: calc((1lh - 0.75em) / 2);
    }
    .mica-skeleton-rows-list :global(.mica-skeleton-rows-media) {
      width: 64px;
      height: 36px;
      border-radius: var(--mica-shape-small);
    }
  }
</style>
