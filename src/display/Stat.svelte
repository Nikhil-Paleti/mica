<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /** What is counted ("Done this week"). */
    label: string;
    /** The number, already formatted ("12", "4h 30m", "86%"). */
    value: string | number;
    /** A small unit after the value ("of 31", "days"). */
    unit?: string;
    /** A line under the value ("Since Monday"). */
    detail?: string;
    /** Change since last time, e.g. "+3" or "-12%". */
    change?: string;
    /** Which way the change went, for the arrow. */
    trend?: "up" | "down" | "flat";
    /** Is the change good news? Colours it green or red; leave out to keep it gray. */
    good?: boolean;
    size?: "sm" | "md" | "lg";
    /** Drawn beside the number, e.g. a ProgressRing or an Icon. */
    aside?: Snippet;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    label,
    value,
    unit,
    detail,
    change,
    trend,
    good,
    size = "md",
    aside,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const id = $props.id();
  const arrows = { up: "↑", down: "↓", flat: "→" };
  const words = { up: "up", down: "down", flat: "no change" };
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-stat", size, className]}
  role="group"
  aria-labelledby={`${id}-label ${rest["aria-labelledby"] ?? ""}`.trim()}
>
  <span id="{id}-label" class="mica-stat-label">{label}</span>
  <div class="mica-stat-line">
    <span class="mica-stat-value">{value}</span>
    {#if unit}<span class="mica-stat-unit">{unit}</span>{/if}
    {#if change}
      <span
        class="mica-stat-change"
        class:good={good === true}
        class:bad={good === false}
      >
        {#if trend}<span aria-hidden="true">{arrows[trend]}</span><span
            class="mica-visually-hidden"
          >
            {words[trend]}
          </span>{/if}
        {change}
      </span>
    {/if}
    {#if aside}<span class="mica-stat-aside">{@render aside()}</span>{/if}
  </div>
  {#if detail}<span class="mica-stat-detail">{detail}</span>{/if}
</div>

<style>
  @layer mica {
    .mica-stat {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .mica-stat-label {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-stat-line {
      display: flex;
      align-items: baseline;
      gap: 6px;
      min-width: 0;
    }
    /* The number in Material's title-large (sm title-medium, lg
       headline-medium). */
    .mica-stat-value {
      color: var(--mica-on-surface);
      font: var(--mica-type-title-large);
      letter-spacing: var(--mica-tracking-title-large);
      font-variant-numeric: tabular-nums;
    }
    .sm .mica-stat-value {
      font: var(--mica-type-title-medium);
      letter-spacing: var(--mica-tracking-title-medium);
    }
    .lg .mica-stat-value {
      font: var(--mica-type-headline-medium);
      letter-spacing: var(--mica-tracking-headline-medium);
    }
    .mica-stat-unit {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-stat-change {
      display: inline-flex;
      gap: 2px;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      font-variant-numeric: tabular-nums;
    }
    .mica-stat-change.good {
      color: var(--mica-ok-text);
    }
    .mica-stat-change.bad {
      color: var(--mica-danger-text);
    }
    .mica-stat-aside {
      align-self: center;
      display: inline-flex;
      margin-left: auto;
      color: var(--mica-on-surface-variant);
    }
    .mica-stat-detail {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
  }
</style>
