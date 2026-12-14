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
    /** @deprecated Use `limit`; `budget` goes in 0.14. */
    budget?: number;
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
  import { colorShades, colorValue } from "../foundations/color";
  import MeterTrack from "./MeterTrack.svelte";
  import { formatNumber, withLabels } from "../utils/locale";

  interface Props {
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
    class?: string;
  }

  let {
    items,
    label,
    max,
    format: ownFormat,
    locale,
    labels,
    leading,
    class: className = "",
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
  const limitOf = (item: BarItem) => item.limit ?? item.budget;
  const full = $derived(
    max ??
      Math.max(
        0,
        ...items.map((item) => Math.max(item.value, limitOf(item) ?? 0)),
      ),
  );
</script>

<ul class="mica-bar-list {className}" aria-label={label}>
  {#each items as item (item.id)}
    {@const solid = Math.min(item.split ?? item.value, item.value)}
    {@const given = limitOf(item)}
    {@const budget = given === undefined ? undefined : Math.max(0, given)}
    {@const over = budget === undefined ? 0 : item.value - budget}
    <li
      class="item"
      class:over={over > 0}
      style:--meter={colorValue(item.color)}
    >
      <div class="head">
        {#if leading}{@render leading(item)}{/if}
        <span class="label">{item.label}</span>
        {#if item.detail}<span class="detail">{item.detail}</span>{/if}
        <span class="value">{item.valueText ?? format(item.value)}</span>
        {#if budget !== undefined}
          <span class="mica-visually-hidden">
            , {words.limit(format(budget))}{over > 0
              ? `, ${words.over(format(over))}`
              : ""}
          </span>
        {/if}
      </div>
      <span class="bar" aria-hidden="true">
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
          class="note"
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
  .mica-bar-list {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
    font: var(--mica-type-small);
  }
  /* The detail gives way first, so the name stays readable. */
  .label {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    color: var(--mica-text);
    font-weight: var(--mica-weight-medium);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .detail {
    flex: 0 100 auto;
    margin-left: auto;
    min-width: 0;
    overflow: hidden;
    color: var(--mica-text-3);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .value {
    flex: none;
    margin-left: auto;
    color: var(--mica-text-2);
    font-variant-numeric: tabular-nums;
  }
  .bar {
    display: block;
  }
  .over .value {
    color: var(--mica-danger-text);
  }
  .detail + .value {
    margin-left: 0;
  }
  .note {
    color: var(--mica-text-3);
    font: var(--mica-type-caption);
  }
</style>
