<script lang="ts">
  import Skeleton from "./Skeleton.svelte";

  interface Props {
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
    class?: string;
  }

  let {
    count = 3,
    leading = "none",
    description = false,
    end = false,
    size = "md",
    label = "Loading",
    class: className = "",
  }: Props = $props();

  /** Lines of different lengths read as text, not as a table of bars. */
  const widths = ["62%", "48%", "74%", "55%", "68%", "42%"];
</script>

<div class="mica-skeleton-rows {size} {className}" role="status">
  <span class="label">{label}</span>
  {#each { length: count }, i (i)}
    <div class="row" aria-hidden="true">
      {#if leading === "icon"}
        <Skeleton shape="circle" />
      {:else if leading === "media"}
        <Skeleton shape="block" class="media" />
      {/if}
      <div class="main">
        <Skeleton width={widths[i % widths.length]} />
        {#if description}<Skeleton width="28%" class="second" />{/if}
      </div>
      {#if end}<Skeleton width="3rem" class="end" />{/if}
    </div>
  {/each}
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: var(--mica-space-3);
    min-height: var(--mica-row);
    padding: 0 var(--mica-space-4);
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    font: var(--mica-type-body);
  }
  .sm .row {
    gap: 10px;
    min-height: var(--mica-row-sm);
    padding: 0 var(--mica-space-3);
  }
  .main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--mica-space-2);
    min-width: 0;
    padding: 12px 0;
  }
  .main :global(.second) {
    font: var(--mica-type-small);
  }
  .row :global(.media) {
    width: 64px;
    height: 36px;
    margin: var(--mica-space-2) 0;
    border-radius: var(--mica-radius-sm);
  }
  .row :global(.end) {
    font: var(--mica-type-small);
  }
  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
