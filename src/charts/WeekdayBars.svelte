<script lang="ts" module>
  /** The words WeekdayBars say of their own. Pass any of them in `labels`. */
  export interface WeekdayBarsLabels {
    /** A day with no value (null). */
    none: string;
  }
</script>

<script lang="ts">
  import { colorValue } from "../foundations/color";
  import { formatNumber, withLabels } from "../utils/locale";

  interface Props {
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
     * `none`: "nothing due".
     */
    labels?: Partial<WeekdayBarsLabels>;
    class?: string;
  }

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
  const words = $derived(withLabels({ none: "nothing due" }, labels));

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

<div
  class="mica-weekday-bars {className}"
  role="group"
  aria-label={label}
  style:--bar={colorValue(color)}
  style:--height="{height}px"
>
  {#each bars as bar (bar.index)}
    <div
      class="day"
      role="img"
      aria-label="{bar.long}: {bar.value === null ? words.none : bar.text}"
    >
      <span class="value" aria-hidden="true">{bar.text}</span>
      <span class="track" aria-hidden="true">
        <span class="fill" style:height="{(bar.value ?? 0) * 100}%"></span>
      </span>
      <span class="name" aria-hidden="true">{bar.short}</span>
    </div>
  {/each}
</div>

<style>
  .mica-weekday-bars {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: var(--mica-space-2);
  }
  .day {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--mica-space-1);
    min-width: 0;
  }
  .value {
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    font-variant-numeric: tabular-nums;
  }
  .track {
    display: flex;
    align-items: flex-end;
    width: 100%;
    max-width: 40px;
    height: var(--height);
    border-radius: var(--mica-radius-sm);
    background: var(--mica-gray-3);
    overflow: hidden;
  }
  .fill {
    width: 100%;
    border-radius: var(--mica-radius-sm) var(--mica-radius-sm) 2px 2px;
    background: var(--bar, var(--mica-accent));
  }
  .name {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
</style>
