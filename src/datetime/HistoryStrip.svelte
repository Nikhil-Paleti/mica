<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import { addDays, fromISODate, toISODate } from "../utils/dates";
  import {
    cellOf,
    dayLabels,
    dayName,
    DayNav,
    firstOfWeeks,
    levelOf,
    type DayLabels,
    type DayLevel,
    type GridDay,
    type WeekStart,
  } from "./day-grid.svelte";
  import { withLabels } from "../utils/locale";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color" | "onselect"
  > {
    /** What the strip shows, for screen readers ("Reading, the last 12 weeks"). */
    label: string;
    /**
     * Each day's level: 0 (nothing) to 1 (all of it), "rest" for a day left
     * out on purpose, null for a day that doesn't count. Days after `today`
     * are left blank.
     */
    day: (date: string) => DayLevel;
    /** The last day, "YYYY-MM-DD". Default: today. Pass it when rendering on the server, where the clock and time zone are the server's. */
    today?: string;
    /** Number of weeks. Left out, the strip takes the width it is given and fits as many weeks as it can, up to `maxWeeks`. */
    weeks?: number;
    /** The most weeks to fit when `weeks` is left out. */
    maxWeeks?: number;
    /** The day weeks start on: 0 Sunday, 1 Monday, up to 6 Saturday. */
    weekStart?: WeekStart;
    /** Day size in pixels. */
    cell?: number;
    /** Fill for done days: a label hue name, a state or any CSS color. Default accent. */
    color?: string;
    /**
     * `days` draws the days. `months` draws only month names over the weeks
     * where a month starts, for a column header above strips of the same width.
     */
    show?: "days" | "months";
    /** Each day's name for screen readers and the hover tooltip. Default the date and its level ("Today, Mon, Dec 7: 50%"). */
    describeDay?: (day: GridDay) => string;
    /** Called when a day is clicked or Enter/Space is pressed on it. With it,
     * days are buttons you can move between with the arrow keys. */
    onselect?: (date: string, event: MouseEvent | KeyboardEvent) => void;
    /** Language for month and weekday names and percents ("de"). Default the browser's. */
    locale?: string;
    /**
     * Its words for a day, for another language; each one left out stays
     * English. `today`: (date) => `Today, ${date}`; `nothing`: "nothing";
     * `full`: "full"; `rest`: "rest"; `notCounted`: "not counted". A part
     * is a percent, written in `locale` when it is given.
     */
    labels?: Partial<DayLabels>;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    label,
    day,
    today = toISODate(new Date()),
    weeks,
    maxWeeks = 53,
    weekStart = 1,
    cell = 10,
    color,
    show = "days",
    describeDay,
    onselect,
    locale,
    labels,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(withLabels(dayLabels, labels));

  const GAP = 2;
  const WEEK_GAP = 6;

  let width = $state(0);
  const weekWidth = $derived(7 * cell + 6 * GAP);
  const count = $derived(
    weeks ??
      Math.max(
        1,
        Math.min(
          maxWeeks,
          Math.floor((width + WEEK_GAP) / (weekWidth + WEEK_GAP)),
        ),
      ),
  );

  /** The first day shown: the start of the week `count - 1` weeks before today's. */
  const first = $derived(firstOfWeeks(today, count, weekStart));

  const rows = $derived(
    Array.from({ length: count }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const date = addDays(first, w * 7 + d);
        return date <= today ? date : null;
      }),
    ),
  );

  /** A month's short name over the week it starts in, and over the first week. */
  const months = $derived(
    rows.map((week, index) => {
      const start = week[0]!;
      const startsMonth = Array.from({ length: 7 }, (_, d) =>
        addDays(start, d),
      ).find((date) => date.endsWith("-01"));
      const at = index === 0 ? start : startsMonth;
      return at
        ? fromISODate(at)!.toLocaleDateString(locale, { month: "short" })
        : "";
    }),
  );

  const nav = new DayNav({
    range: () => [first, today],
    home: () => today,
    root: () => ref ?? undefined,
  });
</script>

<div
  {...rest}
  bind:this={ref}
  bind:clientWidth={width}
  class={["mica-history-strip", className]}
  class:fill={weeks === undefined}
  role={show === "days" ? "group" : undefined}
  aria-label={show === "days" ? label : undefined}
  aria-hidden={show === "months" || undefined}
  style:--cell="{cell}px"
  style:--gap="{GAP}px"
  style:--week-gap="{WEEK_GAP}px"
  style:--week="{weekWidth}px"
  style:--done={colorValue(color)}
>
  {#if show === "months"}
    {#each months as month, index (index)}
      <span class="mica-history-strip-month">{month}</span>
    {/each}
  {:else}
    {#each rows as week, w (w)}
      <div class="mica-history-strip-week">
        {#each week as date, d (d)}
          {#if date}
            {@const given = day(date)}
            {@const cell = cellOf(levelOf(given))}
            {@const title = dayName(date, given, today, {
              locale,
              labels: words,
              sayToday: true,
              describeDay,
            })}
            {#if onselect}
              <button
                type="button"
                class="mica-history-strip-cell {cell.kind}"
                class:today={date === today}
                style:--level={cell.level}
                data-date={date}
                tabindex={date === nav.current ? 0 : -1}
                aria-label={title}
                {title}
                onkeydown={(event) => nav.keydown(event, date)}
                onclick={(event) => {
                  nav.focused = date;
                  onselect(date, event);
                }}
              ></button>
            {:else}
              <span
                class="mica-history-strip-cell {cell.kind}"
                class:today={date === today}
                style:--level={cell.level}
                role="img"
                aria-label={title}
                {title}
              ></span>
            {/if}
          {:else}
            <span class="mica-history-strip-cell blank"></span>
          {/if}
        {/each}
      </div>
    {/each}
  {/if}
</div>

<style>
  @layer mica {
    .mica-history-strip {
      display: flex;
      gap: var(--week-gap);
      min-width: 0;
      overflow: hidden;
      padding: 3px 0;
    }
    /* Fitting weeks to the space: take all of it, in a flex row or a grid cell. */
    .fill {
      width: 100%;
    }
    .mica-history-strip-week {
      display: flex;
      flex: none;
      gap: var(--gap);
    }
    .mica-history-strip-month {
      flex: none;
      width: var(--week);
      overflow: visible;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      white-space: nowrap;
    }
    .mica-history-strip-cell {
      display: block;
      flex: none;
      width: var(--cell);
      height: var(--cell);
      padding: 0;
      border: 0;
      border-radius: 2px;
      background: var(--mica-surface-container-highest);
    }
    button.mica-history-strip-cell {
      cursor: pointer;
    }
    button.mica-history-strip-cell:hover {
      outline: var(--mica-line-width) solid var(--mica-on-surface-variant);
    }
    button.mica-history-strip-cell:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 1px;
    }
    .mica-history-strip-cell.blank {
      background: none;
    }
    .mica-history-strip-cell.off {
      background: none;
      box-shadow: inset 0 0 0 var(--mica-line-width) var(--mica-outline-variant);
    }
    /* A partial day deepens with its level: 40% at half. */
    .mica-history-strip-cell.some {
      background: color-mix(
        in srgb,
        var(--done, var(--mica-primary)) calc(20% + var(--level, 0.5) * 40%),
        transparent
      );
    }
    .mica-history-strip-cell.done {
      background: var(--done, var(--mica-primary));
    }
    .mica-history-strip-cell.skipped {
      background: repeating-linear-gradient(
        -45deg,
        var(--mica-outline-variant) 0 1px,
        var(--mica-surface-container-highest) 1px 3px
      );
    }
    .mica-history-strip-cell.today {
      box-shadow:
        0 0 0 var(--mica-line-width) var(--mica-surface),
        0 0 0 calc(var(--mica-line-width) * 2) var(--mica-primary);
    }
  }
</style>
