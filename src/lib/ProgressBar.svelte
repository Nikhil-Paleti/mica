<script lang="ts">
  import { colorValue } from "./color";

  interface Props {
    /** How much is done, from 0 to `max`. */
    value: number;
    max?: number;
    /** What it measures, for screen readers ("Project progress"). */
    label: string;
    /** Bar color: a label hue name, a token, or any CSS color. Default accent. */
    color?: string;
    size?: "sm" | "md";
    class?: string;
  }

  let {
    value,
    max = 100,
    label,
    color,
    size = "md",
    class: className = "",
  }: Props = $props();

  const clamped = $derived(Math.max(0, Math.min(value, max)));
  const ratio = $derived(max > 0 ? clamped / max : 0);
  const fill = $derived(colorValue(color));
</script>

<div
  class="bar {size} {className}"
  role="progressbar"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={max}
  aria-valuenow={clamped}
  style:--fill={fill}
>
  <span class="fill" style:transform="scaleX({ratio})"></span>
</div>

<style>
  .bar {
    position: relative;
    width: 100%;
    height: 6px;
    overflow: hidden;
    border-radius: var(--mica-radius-full);
    background: var(--mica-gray-4);
  }
  .sm {
    height: 4px;
  }
  .fill {
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: var(--fill, var(--mica-accent));
    transform-origin: left;
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
</style>
