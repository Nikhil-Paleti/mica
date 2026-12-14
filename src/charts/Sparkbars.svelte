<script lang="ts">
  import { colorValue } from "../foundations/color";

  interface Props {
    /** One number per bar, oldest first, e.g. the last 8 weeks. */
    values: number[];
    /** What the bars show, for screen readers ("Hours, last 8 weeks"). The values are read after it. */
    label: string;
    /** Color of the marked bar: a label hue, a state or any CSS color. Default the accent. */
    color?: string;
    /** Which bar is marked in the color. Default the last (now). */
    highlight?: number;
    /** gray (default): the other bars are gray. tint: they're a pale shade of the color. */
    tone?: "gray" | "tint";
    /** Height in px. */
    height?: number;
    /** Width of one bar in px. */
    barWidth?: number;
    /** A cap, e.g. hours a week. Bars over it take the danger color, and a faint line marks it. */
    limit?: number;
    /** How a value is read out. Default as is. */
    format?: (value: number) => string;
    class?: string;
  }

  let {
    values,
    label,
    color,
    highlight,
    tone = "gray",
    height = 24,
    barWidth = 5,
    limit,
    format = (value) => String(value),
    class: className = "",
  }: Props = $props();

  const top = $derived(Math.max(0, ...values, limit ?? 0));
  const marked = $derived(highlight ?? values.length - 1);
  const isOver = (value: number) => limit !== undefined && value > limit;
  const spoken = $derived(
    `${label}${limit === undefined ? "" : `, limit ${format(limit)}`}: ${values
      .map((value) => (isOver(value) ? `${format(value)} over` : format(value)))
      .join(", ")}`,
  );
  const at = (value: number) =>
    top > 0 ? `${(Math.max(value, 0) / top) * 100}%` : "0%";
</script>

<span
  class="mica-sparkbars {tone} {className}"
  role="img"
  aria-label={spoken}
  style:--bar={colorValue(color)}
  style:--height="{height}px"
  style:--width="{barWidth}px"
>
  {#each values as value, i (i)}
    <i
      class:marked={i === marked}
      class:over={isOver(value)}
      style:height={at(value)}
    ></i>
  {/each}
  {#if limit !== undefined && top > 0}
    <b class="limit" style:bottom={at(limit)}></b>
  {/if}
</span>

<style>
  .mica-sparkbars {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: flex-end;
    gap: 2px;
    height: var(--height);
  }
  i {
    width: var(--width);
    min-height: 2px;
    border-radius: 1.5px;
    background: var(--mica-gray-6);
  }
  .tint i {
    background: color-mix(
      in srgb,
      var(--bar, var(--mica-accent)) 30%,
      transparent
    );
  }
  i.marked {
    background: var(--bar, var(--mica-accent));
  }
  i.over {
    background: color-mix(in srgb, var(--mica-danger-solid) 45%, transparent);
  }
  i.marked.over {
    background: var(--mica-danger-solid);
  }
  .limit {
    position: absolute;
    right: -2px;
    left: -2px;
    border-top: var(--mica-line-width) dashed var(--mica-text-3);
    pointer-events: none;
  }
</style>
