<script lang="ts" module>
  /** The words WeekdayBars say of their own. Pass any of them in `labels`. */
  export interface WeekdayBarsLabels {
    /** A day with no value (null). */
    none: string;
    /** Head of the column of days in the table screen readers get. */
    day: string;
    /** Head of the column of values in that table. */
    value: string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import { formatNumber, withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color"
  > & {
    /** What the bars show, for screen readers ("Reading, done by weekday"). */
    label: string;
    /**
     * One value per weekday from 0 to 1, Sunday first (as `Date.getDay()`),
     * e.g. the share of Mondays a habit was done. `null` for a day with
     * nothing to count.
     */
    values: (number | null)[];
    /** The day the row starts on: 0 Sunday, 1 Monday, up to 6 Saturday. */
    weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** Bar color: a label hue name, a state or any CSS color. Default accent. */
    color?: string;
    /** Height of a full bar in px. */
    height?: number;
    /** The value written over each bar. Default a whole percent. */
    format?: (value: number) => string;
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `none`: "nothing due"; `day`: "Day" and `value`: "Value", the heads
     * of the columns of the table screen readers get.
     */
    labels?: Partial<WeekdayBarsLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    label,
    values,
    weekStart = 1,
    color,
    height = 64,
    format: ownFormat,
    locale,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  /** A percent; in `locale` when given, else as it always was ("50%"). */
  const format = $derived(
    ownFormat ??
      ((value: number) =>
        locale === undefined
          ? `${Math.round(value * 100)}%`
          : formatNumber(value, locale, {
              style: "percent",
              maximumFractionDigits: 0,
            })),
  );
  const words = $derived(
    withLabels<WeekdayBarsLabels>(
      { none: "nothing due", day: "Day", value: "Value" },
      labels,
    ),
  );

  // Jan 4 2026 was a Sunday: day k of the week is Jan 4 + k.
  const dayName = (index: number, style: "short" | "long") =>
    new Date(2026, 0, 4 + index).toLocaleDateString(locale, {
      weekday: style,
    });

  const bars = $derived(
    Array.from({ length: 7 }, (_, k) => {
      const index = (k + weekStart) % 7;
      const value = values[index] ?? null;
      const shown = value === null ? null : Math.min(1, Math.max(0, value));
      return {
        index,
        value: shown,
        short: dayName(index, "short"),
        long: dayName(index, "long"),
        text: shown === null ? "–" : format(shown),
      };
    }),
  );
</script>

<!-- Screen readers get a table of the days and their values; the bars are
     drawn for the eye only. -->
<div
  {...rest}
  bind:this={ref}
  class={["mica-weekday-bars", className]}
  style:--bar={colorValue(color)}
  style:--height="{height}px"
>
  {#each bars as bar (bar.index)}
    <div class="mica-weekday-bars-day" aria-hidden="true">
      <span class="mica-weekday-bars-value">{bar.text}</span>
      <span class="mica-weekday-bars-track">
        <span
          class="mica-weekday-bars-fill"
          style:height="{(bar.value ?? 0) * 100}%"
        ></span>
      </span>
      <span class="mica-weekday-bars-name">{bar.short}</span>
    </div>
  {/each}
  <!-- Hidden by a box around it: Firefox draws a hidden table's caption. -->
  <div class="mica-visually-hidden">
    <table>
      <caption>{label}</caption>
      <thead>
        <tr>
          <th scope="col">{words.day}</th>
          <th scope="col">{words.value}</th>
        </tr>
      </thead>
      <tbody>
        {#each bars as bar (bar.index)}
          <tr>
            <th scope="row">{bar.long}</th>
            <td>{bar.value === null ? words.none : bar.text}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>

<style>
  @layer mica {
    .mica-weekday-bars {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: var(--mica-space-2);
    }
    .mica-weekday-bars-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--mica-space-1);
      min-width: 0;
    }
    .mica-weekday-bars-value {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      font-variant-numeric: tabular-nums;
    }
    .mica-weekday-bars-track {
      display: flex;
      align-items: flex-end;
      width: 100%;
      max-width: 40px;
      height: var(--height);
      border-radius: var(--mica-shape-extra-small);
      background: var(--mica-surface-container-high);
      overflow: hidden;
    }
    .mica-weekday-bars-fill {
      width: 100%;
      border-radius: var(--mica-shape-extra-small) var(--mica-shape-extra-small)
        2px 2px;
      background: var(--bar, var(--mica-primary));
    }
    .mica-weekday-bars-name {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
  }
</style>
