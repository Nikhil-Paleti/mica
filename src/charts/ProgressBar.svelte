<script lang="ts">
  import { Progress } from "bits-ui";
  import { colorValue } from "../foundations/color";
  import MeterTrack from "./MeterTrack.svelte";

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
  const fill = $derived(colorValue(color));
</script>

<Progress.Root value={clamped} {max} aria-label={label}>
  {#snippet child({ props })}
    <div
      {...props}
      class="mica-progress-bar {size} {className}"
      style:--fill={fill}
      style:--meter={fill}
    >
      <MeterTrack value={clamped} {max} height={size === "sm" ? 4 : 6} />
    </div>
  {/snippet}
</Progress.Root>

<style>
  .mica-progress-bar {
    display: block;
    width: 100%;
  }
</style>
