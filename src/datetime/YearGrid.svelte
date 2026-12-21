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
    /** What the grid shows, for screen readers ("Reading, the last year"). */
    label: string;
    /**
     * Each day's level: 0 (nothing) to 1 (all of it), "rest" for a day left
     * out on purpose, null for a day that doesn't count. Days after `today`
     * are not drawn.
     */
    day: (date: string) => DayLevel;
    /** The last day drawn, "YYYY-MM-DD". Default: today. Pass it when rendering on the server, where the clock and time zone are the server's. */
    today?: string;
    /** Number of week columns. */
    weeks?: number;
    /** The day weeks start on: 0 Sunday, 1 Monday, up to 6 Saturday. */
    weekStart?: WeekStart;
    /** Cell size in pixels. */
    cell?: number;
    /** Fill for done days: a label hue name or any CSS color. Default accent. */
    color?: string;
    /** Each day's name for screen readers and the hover tooltip. Default the date and its level ("Mon, Dec 7, 2026: 50%"). */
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
    weeks = 53,
    weekStart = 1,
    cell = 9,
    color,
    describeDay,
    onselect,
    locale,
    labels,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(withLabels(dayLabels, labels));

  const first = $derived(firstOfWeeks(today, weeks, weekStart));

  const columns = $derived(
    Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const date = addDays(first, w * 7 + d);
        return date <= today ? date : null;
      }),
    ),
  );

  // A month's short name over the column where it starts. The first column is
  // left blank since its month is usually cut off.
  const months = $derived.by(() => {
    let last = "";
    return columns.map((column, index) => {
      const start = column[0]!;
      const month = start.slice(5, 7);
      if (month === last) return "";
      last = month;
      if (index === 0) return "";
      return fromISODate(start)!.toLocaleDateString(locale, { month: "short" });
    });
  });

  const nav = new DayNav({
    range: () => [first, today],
    home: () => today,
    root: () => ref ?? undefined,
    weeksAcross: true,
  });
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-year-grid", className]}
  role="group"
  aria-label={label}
  style:--cell="{cell}px"
  style:--done={colorValue(color)}
>
  <div class="mica-year-grid-months" aria-hidden="true">
    {#each months as month, index (index)}<span>{month}</span>{/each}
  </div>
  <div class="mica-year-grid-columns">
    {#each columns as column, w (w)}
      <div class="mica-year-grid-column">
        {#each column as date, d (d)}
          {#if date}
            {@const given = day(date)}
            {@const cell = cellOf(levelOf(given))}
            {@const title = dayName(date, given, today, {
              locale,
              labels: words,
              year: true,
              describeDay,
            })}
            {#if onselect}
              <button
                type="button"
                class="mica-year-grid-cell {cell.kind}"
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
                class="mica-year-grid-cell {cell.kind}"
                class:today={date === today}
                style:--level={cell.level}
                role="img"
                aria-label={title}
                {title}
              ></span>
            {/if}
          {:else}
            <span class="mica-year-grid-cell blank"></span>
          {/if}
        {/each}
      </div>
    {/each}
  </div>
</div>

<style>
  @layer mica {
    .mica-year-grid {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-1);
      max-width: 100%;
      overflow-x: auto;
    }
    .mica-year-grid-months,
    .mica-year-grid-columns {
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: var(--cell);
      gap: 1px;
    }
    .mica-year-grid-months span {
      overflow: visible;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-small);
      letter-spacing: var(--mica-tracking-label-small);
      line-height: var(--mica-leading-none);
      white-space: nowrap;
    }
    .mica-year-grid-column {
      display: grid;
      grid-template-rows: repeat(7, var(--cell));
      gap: 1px;
    }
    .mica-year-grid-cell {
      display: block;
      width: var(--cell);
      height: var(--cell);
      padding: 0;
      border: 0;
      border-radius: 2px;
      background: var(--mica-surface-container-highest);
    }
    button.mica-year-grid-cell {
      cursor: pointer;
    }
    button.mica-year-grid-cell:hover {
      outline: var(--mica-line-width) solid var(--mica-on-surface-variant);
    }
    .mica-year-grid-cell.blank {
      background: none;
    }
    /* A partial day deepens with its level: 40% at half. */
    .mica-year-grid-cell.some {
      background: color-mix(
        in srgb,
        var(--done, var(--mica-primary)) calc(20% + var(--level, 0.5) * 40%),
        transparent
      );
    }
    .mica-year-grid-cell.off {
      background: none;
      box-shadow: inset 0 0 0 var(--mica-line-width) var(--mica-outline-variant);
    }
    .mica-year-grid-cell.done {
      background: var(--done, var(--mica-primary));
    }
    .mica-year-grid-cell.skipped {
      background: repeating-linear-gradient(
        -45deg,
        var(--mica-outline-variant) 0 1px,
        var(--mica-surface-container-highest) 1px 3px
      );
    }
    .mica-year-grid-cell.today {
      box-shadow:
        0 0 0 var(--mica-line-width) var(--mica-surface),
        0 0 0 calc(var(--mica-line-width) * 2) var(--mica-primary);
    }
  }
</style>
