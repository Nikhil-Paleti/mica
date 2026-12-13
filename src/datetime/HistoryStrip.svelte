<script lang="ts">
  import { colorValue } from "../foundations/color";
  import { addDays, fromISODate, toISODate } from "../utils/dates";
  import type { MonthDay } from "./MonthGrid.svelte";

  interface Props {
    /** What the strip shows, for screen readers ("Reading, the last 12 weeks"). */
    label: string;
    /** How each day went: as in `MonthGrid`, with `off` for a day nothing was due. Days after `today` are left blank. */
    day: (date: string) => MonthDay;
    /** The last day, "YYYY-MM-DD". Default: today. */
    today?: string;
    /** Number of weeks. Left out, the strip takes the width it is given and fits as many weeks as it can, up to `maxWeeks`. */
    weeks?: number;
    /** The most weeks to fit when `weeks` is left out. */
    maxWeeks?: number;
    /** 0 starts weeks on Sunday, 1 on Monday. */
    weekStart?: 0 | 1;
    /** Day size in pixels. */
    cell?: number;
    /** Fill for done days: a label hue name, a state or any CSS color. Default accent. */
    color?: string;
    /**
     * `days` draws the days. `months` draws only month names over the weeks
     * where a month starts, for a column header above strips of the same width.
     */
    show?: "days" | "months";
    /** Each day's name for screen readers and the hover tooltip. */
    describe?: (date: string, state: MonthDay) => string;
    /** Called when a day is clicked or Enter/Space is pressed on it. With it,
     * days are buttons you can move between with the arrow keys. */
    onselect?: (date: string, event: MouseEvent | KeyboardEvent) => void;
    locale?: string;
    class?: string;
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
    describe,
    onselect,
    locale,
    class: className = "",
  }: Props = $props();

  const GAP = 2;
  const WEEK_GAP = 6;
  const words: Record<MonthDay, string> = {
    empty: "not done",
    some: "partly done",
    done: "done",
    skipped: "skipped",
    off: "nothing due",
  };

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
  const first = $derived.by(() => {
    const lead = (fromISODate(today)!.getDay() - weekStart + 7) % 7;
    return addDays(today, -lead - 7 * (count - 1));
  });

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

  function name(date: string, state: MonthDay) {
    if (describe) return describe(date, state);
    const when = fromISODate(date)!.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return `${date === today ? "Today, " : ""}${when}: ${words[state]}`;
  }

  let focused = $state<string | undefined>();
  const current = $derived(
    focused && focused >= first && focused <= today ? focused : today,
  );
  let strip = $state<HTMLElement>();

  function move(to: string) {
    const next = to < first ? first : to > today ? today : to;
    focused = next;
    queueMicrotask(() =>
      strip?.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus(),
    );
  }

  function onkeydown(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (event.key in steps) move(addDays(current, steps[event.key]!));
    else if (event.key === "Home") move(first);
    else if (event.key === "End") move(today);
    else return;
    event.preventDefault();
  }
</script>

<div
  bind:this={strip}
  bind:clientWidth={width}
  class="mica-history-strip mica-history {className}"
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
      <span class="month">{month}</span>
    {/each}
  {:else}
    {#each rows as week, w (w)}
      <div class="week">
        {#each week as date, d (d)}
          {#if date}
            {@const state = day(date)}
            {@const title = name(date, state)}
            {#if onselect}
              <button
                type="button"
                class="cell {state}"
                class:today={date === today}
                data-date={date}
                tabindex={date === current ? 0 : -1}
                aria-label={title}
                {title}
                {onkeydown}
                onclick={(event) => {
                  focused = date;
                  onselect(date, event);
                }}
              ></button>
            {:else}
              <span
                class="cell {state}"
                class:today={date === today}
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
  {/if}
</div>

<style>
  .mica-history {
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
  .week {
    display: flex;
    flex: none;
    gap: var(--gap);
  }
  .month {
    flex: none;
    width: var(--week);
    overflow: visible;
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    white-space: nowrap;
  }
  .cell {
    display: block;
    flex: none;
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
  button.cell:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 1px;
  }
  .cell.blank {
    background: none;
  }
  .cell.off {
    background: none;
    box-shadow: inset 0 0 0 var(--mica-line-width) var(--mica-line);
  }
  .cell.some {
    background: color-mix(
      in srgb,
      var(--done, var(--mica-accent)) 40%,
      transparent
    );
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
    box-shadow:
      0 0 0 1px var(--mica-bg),
      0 0 0 2px var(--mica-text);
  }
</style>
