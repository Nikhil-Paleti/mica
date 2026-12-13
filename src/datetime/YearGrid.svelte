<script module lang="ts">
  /**
   * How a day went: nothing, part of the goal, all of it, or skipped on purpose.
   * @deprecated Use `DayLevel` (0 to 1, "rest" or null); `YearDay` goes in 0.14.
   */
  export type YearDay = "empty" | "some" | "done" | "skipped";
</script>

<script lang="ts">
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
    type DayWord,
    type GridDay,
    type WeekStart,
  } from "./day-grid.svelte";
  import { withLabels } from "../utils/locale";

  interface Props {
    /** What the grid shows, for screen readers ("Reading, the last year"). */
    label: string;
    /**
     * Each day's level: 0 (nothing) to 1 (all of it), "rest" for a day left
     * out on purpose, null for a day that doesn't count. Days after `today`
     * are not drawn. The old words ("empty", "some", "done", "skipped",
     * "off") still work until 0.14.
     */
    day: (date: string) => DayLevel | DayWord;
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
    /** @deprecated Use `describeDay`, which gets the day's level; `describe` goes in 0.14. */
    describe?: (date: string, state: DayWord) => string;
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
    class?: string;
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
    describe,
    onselect,
    locale,
    labels,
    class: className = "",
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

  let grid = $state<HTMLElement>();
  const nav = new DayNav({
    range: () => [first, today],
    home: () => today,
    root: () => grid,
    weeksAcross: true,
  });
</script>

<div
  bind:this={grid}
  class="mica-year-grid year {className}"
  role="group"
  aria-label={label}
  style:--cell="{cell}px"
  style:--done={colorValue(color)}
>
  <div class="months" aria-hidden="true">
    {#each months as month, index (index)}<span>{month}</span>{/each}
  </div>
  <div class="columns">
    {#each columns as column, w (w)}
      <div class="column">
        {#each column as date, d (d)}
          {#if date}
            {@const given = day(date)}
            {@const cell = cellOf(levelOf(given))}
            {@const title = dayName(date, given, today, {
              locale,
              labels: words,
              year: true,
              describeDay,
              describe,
            })}
            {#if onselect}
              <button
                type="button"
                class="cell {cell.kind}"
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
                class="cell {cell.kind}"
                class:today={date === today}
                style:--level={cell.level}
                role="img"
                aria-label={title}
                {title}
              ></span>
            {/if}
          {:else}
            <span class="cell blank"></span>
          {/if}
        {/each}
      </div>
    {/each}
  </div>
</div>

<style>
  .year {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-1);
    max-width: 100%;
    overflow-x: auto;
  }
  .months,
  .columns {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: var(--cell);
    gap: 1px;
  }
  .months span {
    overflow: visible;
    color: var(--mica-text-3);
    font-size: var(--mica-font-size-xs);
    line-height: var(--mica-leading-none);
    white-space: nowrap;
  }
  .column {
    display: grid;
    grid-template-rows: repeat(7, var(--cell));
    gap: 1px;
  }
  .cell {
    display: block;
    width: var(--cell);
    height: var(--cell);
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: var(--mica-gray-4);
  }
  button.cell {
    cursor: pointer;
  }
  button.cell:hover {
    outline: var(--mica-line-width) solid var(--mica-gray-9);
  }
  .cell.blank {
    background: none;
  }
  /* A partial day deepens with its level: 40% at half. */
  .cell.some {
    background: color-mix(
      in srgb,
      var(--done, var(--mica-accent)) calc(20% + var(--level, 0.5) * 40%),
      transparent
    );
  }
  .cell.off {
    background: none;
    box-shadow: inset 0 0 0 var(--mica-line-width) var(--mica-line);
  }
  .cell.done {
    background: var(--done, var(--mica-accent));
  }
  .cell.skipped {
    background: repeating-linear-gradient(
      -45deg,
      var(--mica-gray-6) 0 1px,
      var(--mica-gray-3) 1px 3px
    );
  }
  .cell.today {
    box-shadow: 0 0 0 1px var(--mica-text);
  }
</style>
