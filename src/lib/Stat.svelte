<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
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
    class?: string;
  }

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
    class: className = "",
  }: Props = $props();

  const id = $props.id();
  const arrows = { up: "↑", down: "↓", flat: "→" };
  const words = { up: "up", down: "down", flat: "no change" };
</script>

<div
  class="mica-stat {size} {className}"
  role="group"
  aria-labelledby="{id}-label"
>
  <span id="{id}-label" class="label">{label}</span>
  <div class="line">
    <span class="value">{value}</span>
    {#if unit}<span class="unit">{unit}</span>{/if}
    {#if change}
      <span
        class="change"
        class:good={good === true}
        class:bad={good === false}
      >
        {#if trend}<span aria-hidden="true">{arrows[trend]}</span><span
            class="hidden"
          >
            {words[trend]}
          </span>{/if}
        {change}
      </span>
    {/if}
    {#if aside}<span class="aside">{@render aside()}</span>{/if}
  </div>
  {#if detail}<span class="detail">{detail}</span>{/if}
</div>

<style>
  .mica-stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .label {
    font: var(--mica-type-small);
    color: var(--mica-text-2);
  }
  .line {
    display: flex;
    align-items: baseline;
    gap: 6px;
    min-width: 0;
  }
  .value {
    font: var(--mica-type-h3);
    color: var(--mica-text);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }
  .sm .value {
    font: var(--mica-type-h4);
  }
  .lg .value {
    font: var(--mica-type-h1);
    letter-spacing: -0.02em;
  }
  .unit {
    font: var(--mica-type-small);
    color: var(--mica-text-3);
  }
  .change {
    display: inline-flex;
    gap: 2px;
    font: var(--mica-type-small);
    font-weight: var(--mica-weight-medium);
    color: var(--mica-text-3);
    font-variant-numeric: tabular-nums;
  }
  .change.good {
    color: var(--mica-ok-text);
  }
  .change.bad {
    color: var(--mica-danger-text);
  }
  .aside {
    align-self: center;
    display: inline-flex;
    margin-left: auto;
    color: var(--mica-text-3);
  }
  .detail {
    font: var(--mica-type-caption);
    color: var(--mica-text-3);
  }
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
