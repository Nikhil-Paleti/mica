<script lang="ts">
  import { Progress } from "bits-ui";
  import { colorValue } from "../foundations/color";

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

<Progress.Root value={clamped} {max} aria-label={label}>
  {#snippet child({ props })}
    <div
      {...props}
      class="mica-progress-bar bar {size} {className}"
      style:--fill={fill}
    >
      <span class="fill" style:transform="scaleX({ratio})"></span>
    </div>
  {/snippet}
</Progress.Root>

<style>
  .bar {
    position: relative;
    width: 100%;
    height: 6px;
    overflow: hidden;
    border-radius: var(--mica-radius-full);
    background: color-mix(in srgb, var(--mica-text) 10%, transparent);
    box-shadow: var(--mica-shadow-mini-inset);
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
