<script lang="ts" module>
  /**
   * The words Sparkbars say of their own, given amounts as `format` writes
   * them. Pass any of them in `labels`.
   */
  export interface SparkbarsLabels {
    limit: (limit: string) => string;
    /** Head of the column that names each bar in the table screen readers get. */
    bar: string;
    /** Head of the column of values in that table. */
    value: string;
    /** A value past the limit. */
    over: (value: string) => string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import { formatNumber, withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "color"
  > & {
    /** One number per bar, oldest first, e.g. the last 8 weeks. */
    values: number[];
    /** What the bars show, for screen readers ("Hours, last 8 weeks"). The values are read after it. */
    label: string;
    /**
     * A name for each bar, oldest first ("Week 1", "Mar 3"), for the table
     * screen readers get. Default its place: 1, 2, 3.
     */
    names?: string[];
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
    /** Language the values are written in when there's no `format` ("de"). */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `limit`: (limit) => "limit 5"; `over`: (value) => "7 over"; `bar`:
     * "Bar" and `value`: "Value", the heads of the table's columns.
     */
    labels?: Partial<SparkbarsLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    values,
    label,
    names,
    color,
    highlight,
    tone = "gray",
    height = 24,
    barWidth = 5,
    limit,
    format: ownFormat,
    locale,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const format = $derived(
    ownFormat ?? ((value: number) => formatNumber(value, locale)),
  );
  const words = $derived(
    withLabels<SparkbarsLabels>(
      {
        limit: (limit) => `limit ${limit}`,
        over: (value) => `${value} over`,
        bar: "Bar",
        value: "Value",
      },
      labels,
    ),
  );
  const top = $derived(Math.max(0, ...values, limit ?? 0));
  const marked = $derived(highlight ?? values.length - 1);
  const isOver = (value: number) => limit !== undefined && value > limit;
  const spoken = $derived(
    `${label}${limit === undefined ? "" : `, ${words.limit(format(limit))}`}: ${values
      .map((value) =>
        isOver(value) ? words.over(format(value)) : format(value),
      )
      .join(", ")}`,
  );
  const at = (value: number) =>
    top > 0 ? `${(Math.max(value, 0) / top) * 100}%` : "0%";
</script>

<!--
  Screen readers get a table of the values, named with the label and every
  value so it reads the same inside a button or link. It is drawn with ARIA
  table roles on spans, not a <table>, so Sparkbars stays phrasing content
  and can sit inside a paragraph or a button.
-->
<span
  {...rest}
  bind:this={ref}
  class={["mica-sparkbars", tone, className]}
  style:--bar={colorValue(color)}
  style:--height="{height}px"
  style:--width="{barWidth}px"
>
  {#each values as value, i (i)}
    <i
      aria-hidden="true"
      class:marked={i === marked}
      class:over={isOver(value)}
      style:height={at(value)}
    ></i>
  {/each}
  {#if limit !== undefined && top > 0}
    <b class="mica-sparkbars-limit" aria-hidden="true" style:bottom={at(limit)}
    ></b>
  {/if}
  <span class="mica-visually-hidden" role="table" aria-label={spoken}>
    <span role="rowgroup">
      <span role="row">
        <span role="columnheader">{words.bar}</span>
        <span role="columnheader">{words.value}</span>
      </span>
    </span>
    <span role="rowgroup">
      {#each values as value, i (i)}
        <span role="row">
          <span role="rowheader">{names?.[i] ?? String(i + 1)}</span>
          <span role="cell">
            {isOver(value) ? words.over(format(value)) : format(value)}
          </span>
        </span>
      {/each}
    </span>
  </span>
</span>

<style>
  @layer mica {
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
      background: var(--mica-surface-container-highest);
    }
    .tint i {
      background: color-mix(
        in srgb,
        var(--bar, var(--mica-primary)) 30%,
        transparent
      );
    }
    i.marked {
      background: var(--bar, var(--mica-primary));
    }
    i.over {
      background: color-mix(in srgb, var(--mica-danger-solid) 45%, transparent);
    }
    i.marked.over {
      background: var(--mica-danger-solid);
    }
    .mica-sparkbars-limit {
      position: absolute;
      right: -2px;
      left: -2px;
      border-top: var(--mica-line-width) dashed var(--mica-on-surface-variant);
      pointer-events: none;
    }
  }
</style>
