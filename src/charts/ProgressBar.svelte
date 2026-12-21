<script lang="ts">
  import { Progress } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import MeterTrack from "./MeterTrack.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color"
  > & {
    /** How much is done, from 0 to `max`. */
    value: number;
    max?: number;
    /** What it measures, for screen readers ("Project progress"). */
    label: string;
    /** Bar color: a label hue name, a token, or any CSS color. Default primary. */
    color?: string;
    /** md (default): Material's linear progress, 4px. sm: 3px, for dense rows. */
    size?: "sm" | "md";
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    value,
    max = 100,
    label,
    color,
    size = "md",
    class: className = "",
    ref = $bindable(null),
    id,
    ...rest
  }: Props = $props();

  const clamped = $derived(Math.max(0, Math.min(value, max)));
  const fill = $derived(colorValue(color));
</script>

<Progress.Root {...rest} bind:ref value={clamped} {max} aria-label={label}>
  {#snippet child({ props })}
    <!-- Bits' Progress takes `id` but doesn't render it. -->
    <div
      {...props}
      {id}
      class={["mica-progress-bar", size, className]}
      style:--fill={fill}
      style:--meter={fill}
    >
      <MeterTrack value={clamped} {max} height={size === "sm" ? 3 : 4} />
    </div>
  {/snippet}
</Progress.Root>

<style>
  @layer mica {
    .mica-progress-bar {
      display: block;
      width: 100%;
    }
  }
</style>
