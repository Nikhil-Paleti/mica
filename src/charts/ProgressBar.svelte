<script lang="ts">
  import { Progress } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorValue } from "../foundations/color";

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
      style:--fill-track={fill &&
        `color-mix(in srgb, ${fill} 24%, transparent)`}
      style:--share={max > 0 ? clamped / max : 0}
    >
      <span class="mica-progress-bar-done"></span>
      <span class="mica-progress-bar-track"></span>
    </div>
  {/snippet}
</Progress.Root>

<style>
  @layer mica {
    /* Material 3's linear progress: the done part in primary, a 4px gap and
       the rest in secondary-container (or a tint of the bar's color), with a
       dot that marks the end. */
    .mica-progress-bar {
      --bar: var(--fill, var(--mica-primary));
      display: flex;
      width: 100%;
      height: 4px;
    }
    .sm {
      height: 3px;
    }
    span {
      border-radius: var(--mica-shape-full);
      transition: width var(--mica-duration-medium1) var(--mica-easing-standard);
    }
    .mica-progress-bar-done {
      flex: none;
      width: calc(var(--share) * 100%);
      background: var(--bar);
    }
    .mica-progress-bar-track {
      position: relative;
      flex: 1;
      overflow: hidden;
      /* No gap at 0, and none left at the end. */
      margin-left: min(4px, var(--share) * 100%, (1 - var(--share)) * 100%);
      background: var(
        --progress-track,
        var(--fill-track, var(--mica-secondary-container))
      );
    }
    .mica-progress-bar-track::after {
      content: "";
      position: absolute;
      inset: 0 0 0 auto;
      aspect-ratio: 1;
      border-radius: 50%;
      background: var(--bar);
    }
  }
</style>
