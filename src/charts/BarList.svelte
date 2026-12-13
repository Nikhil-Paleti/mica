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
     * A budget for this item, on the same scale as `value`. A tick marks it
     * on the bar, and the part past it takes the danger color.
     */
    budget?: number;
    /** Bar color: a label hue, a state or any CSS color. Default the accent. */
    color?: string;
    /** A short line under the bar. */
    note?: string;
    /** Color of the note's words: a state or a hue name. Default gray. */
    noteColor?: string;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { colorShades, colorValue } from "../foundations/color";

  interface Props {
    items: BarItem[];
    /** What the list shows, for screen readers ("Hours this week"). */
    label: string;
    /** The value of a full bar. Default the largest value. */
    max?: number;
    /** How a value is written. Default as is. */
    format?: (value: number) => string;
    /** Before each label, e.g. a small IconChip. */
    leading?: Snippet<[BarItem]>;
    class?: string;
  }

  let {
    items,
    label,
    max,
    format = (value) => String(value),
    leading,
    class: className = "",
  }: Props = $props();

  const full = $derived(
    max ??
      Math.max(
        0,
        ...items.map((item) => Math.max(item.value, item.budget ?? 0)),
      ),
  );
  const pct = (value: number) =>
    full > 0 ? `${(Math.min(Math.max(value, 0), full) / full) * 100}%` : "0%";
  const span = (from: number, to: number) =>
    `${parseFloat(pct(to)) - parseFloat(pct(from))}%`;
</script>

<ul class="mica-bar-list {className}" aria-label={label}>
  {#each items as item (item.id)}
    {@const solid = Math.min(item.split ?? item.value, item.value)}
    {@const budget =
      item.budget === undefined ? undefined : Math.max(0, item.budget)}
    {@const over = budget === undefined ? 0 : item.value - budget}
    <li class="item" class:over={over > 0} style:--bar={colorValue(item.color)}>
      <div class="head">
        {#if leading}{@render leading(item)}{/if}
        <span class="label">{item.label}</span>
        {#if item.detail}<span class="detail">{item.detail}</span>{/if}
        <span class="value">{item.valueText ?? format(item.value)}</span>
        {#if budget !== undefined}
          <span class="hidden">
            , budget {format(budget)}{over > 0 ? `, ${format(over)} over` : ""}
          </span>
        {/if}
      </div>
      <span class="bar" aria-hidden="true">
        <span class="track">
          <i class="solid" style:width={pct(solid)}></i>
          {#if item.value > solid}
            <i class="light" style:width={pct(item.value - solid)}></i>
          {/if}
          {#if budget !== undefined && solid > budget}
            <i
              class="solid-over"
              style:left={pct(budget)}
              style:width={span(budget, solid)}
            ></i>
          {/if}
          {#if budget !== undefined && item.value > Math.max(budget, solid)}
            <i
              class="light-over"
              style:left={pct(Math.max(budget, solid))}
              style:width={span(Math.max(budget, solid), item.value)}
            ></i>
          {/if}
        </span>
        {#if budget !== undefined}
          <b class="budget" style:left={pct(budget)}></b>
        {/if}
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
    position: relative;
    display: block;
  }
  .track {
    position: relative;
    display: flex;
    height: 8px;
    overflow: hidden;
    border-radius: var(--mica-radius-full);
    background: color-mix(in srgb, var(--mica-text) 10%, transparent);
  }
  .track i {
    flex: none;
    height: 100%;
  }
  .solid {
    background: var(--bar, var(--mica-accent));
  }
  .light {
    background: color-mix(
      in srgb,
      var(--bar, var(--mica-accent)) 40%,
      var(--mica-surface)
    );
  }
  .solid-over,
  .light-over {
    position: absolute;
    top: 0;
  }
  .solid-over {
    background: var(--mica-danger-solid);
  }
  .light-over {
    background: color-mix(
      in srgb,
      var(--mica-danger-solid) 40%,
      var(--mica-surface)
    );
  }
  .budget {
    position: absolute;
    top: -3px;
    bottom: -3px;
    width: 2px;
    margin-left: -1px;
    border-radius: 1px;
    background: var(--mica-text);
  }
  .over .value {
    color: var(--mica-danger-text);
  }
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .detail + .value {
    margin-left: 0;
  }
  .note {
    color: var(--mica-text-3);
    font: var(--mica-type-caption);
  }
</style>
