<script lang="ts">
  import { colorValue } from "../foundations/color";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { formatNumber } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "color"
  > & {
    /** How many slots are taken. */
    value: number;
    /** How many there are: the cap. One bar each. */
    max: number;
    /** What it counts, for screen readers ("Active interests"). */
    label: string;
    /** Color of a taken slot: a label hue, a state or any CSS color. Default the accent. */
    color?: string;
    /** Write the count beside the bars. Default true. */
    count?: boolean;
    /** The count's words, for another language too. Default "3 of 4". */
    format?: (value: number, max: number) => string;
    /** Language the default count's numbers are written in ("de"). */
    locale?: string;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    value,
    max,
    label,
    color,
    count = true,
    format,
    locale,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const cap = $derived(Math.max(0, Math.round(max)));
  const taken = $derived(Math.max(0, Math.round(value)));
  /** Past the cap, each slot over it is drawn too, in danger like the other meters. */
  const over = $derived(taken > cap);
  const text = $derived(
    format
      ? format(taken, cap)
      : `${formatNumber(taken, locale)} of ${formatNumber(cap, locale)}`,
  );
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-slot-meter", className]}
  class:over
  role="meter"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={cap}
  aria-valuenow={taken}
  aria-valuetext={text}
  style:--slot={colorValue(color)}
>
  <span class="mica-slot-meter-slots" aria-hidden="true">
    {#each Array.from({ length: Math.max(cap, taken) }, (_, i) => i) as i (i)}
      <i class:taken={i < taken} class:extra={i >= cap}></i>
    {/each}
  </span>
  {#if count}<span class="mica-slot-meter-count" aria-hidden="true">
      {text}
    </span>{/if}
</span>

<style>
  @layer mica {
    .mica-slot-meter {
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-2);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .mica-slot-meter-slots {
      display: inline-flex;
      gap: 3px;
    }
    i {
      width: 14px;
      height: 6px;
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface-container-highest);
    }
    i.taken {
      background: var(--slot, var(--mica-primary));
    }
    i.extra {
      background: var(--mica-danger-solid);
    }
    .over .mica-slot-meter-count {
      color: var(--mica-danger-text);
    }
  }
</style>
