<script lang="ts" module>
  export interface BarItem {
    id: string;
    /** The bar's name, on the left above it. */
    label: string;
    /** How much: sets the bar's length against the list's `max`. */
    value: number;
    /**
     * The part of `value` drawn solid; the rest of the bar is a light shade
     * of the same color. Leave out for one solid bar.
     */
    split?: number;
    /** The value as written on the right. Default the list's `format(value)`. */
    valueText?: string;
    /** Quieter words before the value, e.g. what the two parts are ("3h work, 1h personal"). */
    detail?: string;
    /**
     * A limit for this item (a budget), on the same scale as `value`. A tick
     * marks it on the bar, and the part past it takes the danger color.
     */
    limit?: number;
    /** Bar color: a label hue, a state or any CSS color. Default the accent. */
    color?: string;
    /** A short line under the bar. */
    note?: string;
    /** Color of the note's words: a state or a hue name. Default gray. */
    noteColor?: string;
  }

  /**
   * The words a BarList says of its own, given amounts as `format` writes
   * them. Pass any of them in `labels`.
   */
  export interface BarListLabels {
    /** An item's limit. */
    limit: (limit: string) => string;
    over: (over: string) => string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades, colorValue } from "../foundations/color";
  import MeterTrack from "./MeterTrack.svelte";
  import { formatNumber, withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLUListElement>,
    "class" | "children" | "color"
  > & {
    items: BarItem[];
    /** What the list shows, for screen readers ("Hours this week"). */
    label: string;
    /** The value of a full bar. Default the largest value. */
    max?: number;
    /** How a value is written. Default as is, or in `locale`. */
    format?: (value: number) => string;
    /** Language the values are written in when there's no `format` ("de"). */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `limit`: (limit) => "budget 5h"; `over`: (over) => "1h over".
     */
    labels?: Partial<BarListLabels>;
    /** Before each label, e.g. a small IconChip. */
    leading?: Snippet<[BarItem]>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLUListElement | null;
  };

  let {
    items,
    label,
    max,
    format: ownFormat,
    locale,
    labels,
    leading,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const format = $derived(
    ownFormat ?? ((value: number) => formatNumber(value, locale)),
  );
  const words = $derived(
    withLabels<BarListLabels>(
      {
        limit: (limit) => `budget ${limit}`,
        over: (over) => `${over} over`,
      },
      labels,
    ),
  );
  const full = $derived(
    max ??
      Math.max(
        0,
        ...items.map((item) => Math.max(item.value, item.limit ?? 0)),
      ),
  );
</script>

<ul
  {...rest}
  bind:this={ref}
  class={["mica-bar-list", className]}
  aria-label={label}
>
  {#each items as item (item.id)}
    {@const solid = Math.min(item.split ?? item.value, item.value)}
    {@const given = item.limit}
    {@const budget = given === undefined ? undefined : Math.max(0, given)}
    {@const over = budget === undefined ? 0 : item.value - budget}
    <li
      class="mica-bar-list-item"
      class:over={over > 0}
      style:--meter={colorValue(item.color)}
    >
      <div class="mica-bar-list-head">
        {#if leading}{@render leading(item)}{/if}
        <span class="mica-bar-list-label">{item.label}</span>
        {#if item.detail}<span class="mica-bar-list-detail">
            {item.detail}
          </span>{/if}
        <span class="mica-bar-list-value">
          {item.valueText ?? format(item.value)}
        </span>
        {#if budget !== undefined}
          <span class="mica-visually-hidden">
            , {words.limit(format(budget))}{over > 0
              ? `, ${words.over(format(over))}`
              : ""}
          </span>
        {/if}
      </div>
      <span class="mica-bar-list-bar" aria-hidden="true">
        <MeterTrack
          value={solid}
          planned={item.value}
          max={full}
          limit={budget}
          tick="always"
          height={8}
        />
      </span>
      {#if item.note}
        <span
          class="mica-bar-list-note"
          style:color={item.noteColor
            ? colorShades(item.noteColor).text
            : undefined}
        >
          {item.note}
        </span>
      {/if}
    </li>
  {/each}
</ul>

<style>
  @layer mica {
    .mica-bar-list {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-3);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .mica-bar-list-item {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }
    .mica-bar-list-head {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    /* The detail gives way first, so the name stays readable. */
    .mica-bar-list-label {
      flex: 0 1 auto;
      min-width: 0;
      overflow: hidden;
      color: var(--mica-on-surface);
      font-weight: var(--mica-weight-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-bar-list-detail {
      flex: 0 100 auto;
      margin-left: auto;
      min-width: 0;
      overflow: hidden;
      color: var(--mica-on-surface-variant);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-bar-list-value {
      flex: none;
      margin-left: auto;
      color: var(--mica-on-surface-variant);
      font-variant-numeric: tabular-nums;
    }
    .mica-bar-list-bar {
      display: block;
    }
    .over .mica-bar-list-value {
      color: var(--mica-danger-text);
    }
    .mica-bar-list-detail + .mica-bar-list-value {
      margin-left: 0;
    }
    .mica-bar-list-note {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
  }
</style>
