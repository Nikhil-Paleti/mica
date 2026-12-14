<script module lang="ts">
  /** How a day went: nothing, part of the goal, all of it, or skipped on purpose. */
  export type YearDay = "empty" | "some" | "done" | "skipped";
</script>

<script lang="ts">
  import { colorValue } from "../foundations/color";
  import { addDays, fromISODate, toISODate } from "../utils/dates";

  interface Props {
    /** What the grid shows, for screen readers ("Reading, the last year"). */
    label: string;
    /** How each day went. Days after `today` are not drawn. */
    day: (date: string) => YearDay;
    /** The last day drawn, "YYYY-MM-DD". Default: today. */
    today?: string;
    /** Number of week columns. */
    weeks?: number;
    /** 0 starts weeks on Sunday, 1 on Monday. */
    weekStart?: 0 | 1;
    /** Cell size in pixels. */
    cell?: number;
    /** Fill for done days: a label hue name or any CSS color. Default accent. */
    color?: string;
    /** Each day's name for screen readers and the hover tooltip. */
    describe?: (date: string, state: YearDay) => string;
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
    weeks = 53,
    weekStart = 1,
    cell = 9,
    color,
    describe,
    onselect,
    locale,
    class: className = "",
  }: Props = $props();

  const words: Record<YearDay, string> = {
    empty: "not done",
    some: "partly done",
    done: "done",
    skipped: "skipped",
  };

  const first = $derived.by(() => {
    const lead = (fromISODate(today)!.getDay() - weekStart + 7) % 7;
    return addDays(today, -lead - 7 * (weeks - 1));
  });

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

  function name(date: string, state: YearDay) {
    if (describe) return describe(date, state);
    const when = fromISODate(date)!.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return `${when}: ${words[state]}`;
  }

  let focused = $state<string | undefined>();
  const current = $derived(
    focused && focused >= first && focused <= today ? focused : today,
  );
  let grid = $state<HTMLElement>();

  function move(to: string) {
    const next = to < first ? first : to > today ? today : to;
    focused = next;
    queueMicrotask(() =>
      grid?.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus(),
    );
  }

  function onkeydown(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowLeft: -7,
      ArrowRight: 7,
      ArrowUp: -1,
      ArrowDown: 1,
    };
    if (event.key in steps) move(addDays(current, steps[event.key]!));
    else if (event.key === "Home") move(first);
    else if (event.key === "End") move(today);
    else return;
    event.preventDefault();
  }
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
    box-shadow: 0 0 0 1px var(--mica-text);
  }
</style>
