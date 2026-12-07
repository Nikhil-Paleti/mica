<script lang="ts">
  import { colorValue } from "./color";

  interface Props {
    value: number;
    max?: number;
    /** For screen readers. Without it the ring is decoration (aria-hidden). */
    label?: string;
    /** Ring color: a label hue name, a token, or any CSS color. Default accent. */
    color?: string;
    /** Diameter in px. 14 next to text (default), 16 in nav, 20 and up for stats. */
    size?: number;
    /** Ring thickness in px. Default scales with size. */
    thickness?: number;
    class?: string;
  }

  let {
    value,
    max = 100,
    label,
    color,
    size = 14,
    thickness,
    class: className = "",
  }: Props = $props();

  const clamped = $derived(Math.max(0, Math.min(value, max)));
  const ratio = $derived(max > 0 ? clamped / max : 0);
  const stroke = $derived(thickness ?? Math.max(2, size / 7));
  const radius = $derived((size - stroke) / 2);
  const length = $derived(2 * Math.PI * radius);
  const fill = $derived(colorValue(color));
</script>

<svg
  class="ring {className}"
  width={size}
  height={size}
  viewBox="0 0 {size} {size}"
  role={label ? "progressbar" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : "true"}
  aria-valuemin={label ? 0 : undefined}
  aria-valuemax={label ? max : undefined}
  aria-valuenow={label ? clamped : undefined}
  style:--fill={fill}
>
  <circle
    class="track"
    cx={size / 2}
    cy={size / 2}
    r={radius}
    stroke-width={stroke}
  />
  <circle
    class="done"
    cx={size / 2}
    cy={size / 2}
    r={radius}
    stroke-width={stroke}
    stroke-dasharray="{ratio * length} {length}"
    transform="rotate(-90 {size / 2} {size / 2})"
  />
</svg>

<style>
  .ring {
    flex: none;
  }
  circle {
    fill: none;
  }
  .track {
    stroke: var(--mica-gray-5);
  }
  .done {
    stroke: var(--fill, var(--mica-accent));
    stroke-linecap: round;
    transition: stroke-dasharray var(--mica-duration-base) var(--mica-ease);
  }
</style>
