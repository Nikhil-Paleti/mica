<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "title"
  > {
    /** The section's name, sentence case: "Due this week". */
    title: string;
    /** A count after the title. */
    count?: number;
    /** Small actions on the right (a ghost button, a menu, a short note), centered on the row. */
    actions?: Snippet;
    /** Heading level for the outline. Default 2. */
    level?: 2 | 3 | 4;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    title,
    count,
    actions,
    level = 2,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
</script>

<div {...rest} bind:this={ref} class={["mica-subhead", className]}>
  <svelte:element this={`h${level}`} class="mica-subhead-title">
    {title}{#if count !== undefined}<span class="mica-subhead-count">
        {count}
      </span>{/if}
  </svelte:element>
  {#if actions}<div class="mica-subhead-actions">{@render actions()}</div>{/if}
</div>

<style>
  @layer mica {
    .mica-subhead {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--mica-space-3);
      min-height: var(--mica-control-sm);
    }
    .mica-subhead-title {
      display: flex;
      align-items: baseline;
      gap: var(--mica-space-2);
      min-width: 0;
      margin: 0;
      color: var(--mica-text-2);
      font: var(--mica-type-label);
      font-size: var(--mica-font-size-sm);
      letter-spacing: var(--mica-tracking-normal);
    }
    .mica-subhead-count {
      color: var(--mica-text-3);
      font-weight: var(--mica-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    .mica-subhead-actions {
      display: flex;
      align-items: center;
      gap: var(--mica-space-1);
    }
  }
</style>
