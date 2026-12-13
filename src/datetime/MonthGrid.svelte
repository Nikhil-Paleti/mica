<script module lang="ts">
  import type { YearDay } from "./YearGrid.svelte";
  /** How a day went, as in YearGrid, or "off" when nothing was due that day. */
  export type MonthDay = YearDay | "off";
</script>

<script lang="ts">
  import Button from "../inputs/Button.svelte";
  import { colorShades } from "../foundations/color";
  import {
    addDays,
    addMonths,
    fromISODate,
    monthGrid,
    toISODate,
  } from "../utils/dates";
  import Icon from "../icons/Icon.svelte";

  interface Props {
    /** What the calendar shows, for screen readers ("Reading"). */
    label: string;
    /** How each day went. Days after `max` show no state. */
    day: (date: string) => MonthDay;
    /** Any day in the month shown, "YYYY-MM-DD". Bindable; the arrows change it. Default: today. */
    month?: string;
    /** Today, "YYYY-MM-DD". Default: the real today. */
    today?: string;
    /** Days after this are faded and can't be pressed. Default: today. Pass "" for no limit. */
    max?: string;
    /** 0 starts weeks on Sunday, 1 on Monday. */
    weekStart?: 0 | 1;
    /** Fill for done days: a label hue name or any CSS color. Default accent. */
    color?: string;
    /** Each day's name for screen readers and the hover tooltip. */
    describe?: (date: string, state: MonthDay) => string;
    /** Called when a day is pressed. With it, days are buttons you move between with the arrow keys. */
    onselect?: (date: string) => void;
    locale?: string;
    class?: string;
  }

  let {
    label,
    day,
    today = toISODate(new Date()),
    month = $bindable(),
    max,
    weekStart = 1,
    color,
    describe,
    onselect,
    locale,
    class: className = "",
  }: Props = $props();

  const shown = $derived(month ?? today);
  const limit = $derived(max === undefined ? today : max || undefined);
  const weeks = $derived(monthGrid(shown, weekStart));
  const monthKey = $derived(shown.slice(0, 7));
  const inMonth = (date: string) => date.slice(0, 7) === monthKey;
  const later = (date: string) => !!limit && date > limit;
  const canNext = $derived(
    !limit || addMonths(`${monthKey}-01`, 1).slice(0, 7) <= limit.slice(0, 7),
  );
  const shades = $derived(color ? colorShades(color) : undefined);

  const title = $derived(
    fromISODate(`${monthKey}-01`)!.toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    }),
  );
  const weekdays = $derived(
    weeks[0]!.map((date) => ({
      short: fromISODate(date)!.toLocaleDateString(locale, {
        weekday: "narrow",
      }),
      long: fromISODate(date)!.toLocaleDateString(locale, { weekday: "long" }),
    })),
  );

  const words: Record<MonthDay, string> = {
    empty: "not done",
    some: "partly done",
    done: "done",
    skipped: "skipped",
    off: "nothing due",
  };

  function name(date: string, state: MonthDay | undefined) {
    const when = fromISODate(date)!.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    if (!state) return when;
    if (describe) return describe(date, state);
    return `${date === today ? "Today, " : ""}${when}: ${words[state]}`;
  }

  function go(months: number) {
    month = addMonths(`${monthKey}-01`, months);
  }

  let grid = $state<HTMLElement>();
  let focused = $state<string | undefined>();
  const days = $derived(weeks.flat().filter(inMonth));
  const pressable = $derived(days.filter((d) => !later(d)));
  const current = $derived(
    focused && pressable.includes(focused)
      ? focused
      : pressable.includes(today)
        ? today
        : pressable[0],
  );

  function move(to: string) {
    if (!pressable.length) return;
    const first = pressable[0]!;
    const last = pressable.at(-1)!;
    const next = to < first ? first : to > last ? last : to;
    focused = next;
    queueMicrotask(() =>
      grid?.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus(),
    );
  }

  function onkeydown(event: KeyboardEvent, date: string) {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (event.key in steps) move(addDays(date, steps[event.key]!));
    else if (event.key === "Home") move(pressable[0]!);
    else if (event.key === "End") move(pressable.at(-1)!);
    else return;
    event.preventDefault();
  }
</script>

<div
  class="mica-month-grid {className}"
  style:--done={shades?.fill}
  style:--on-done={shades?.on}
>
  <div class="head">
    <span class="title" aria-live="polite">{title}</span>
    <Button variant="ghost" label="Previous month" onclick={() => go(-1)}>
      {#snippet icon()}<Icon name="chevron-left" />{/snippet}
    </Button>
    <Button
      variant="ghost"
      label="Next month"
      disabled={!canNext}
      onclick={() => go(1)}
    >
      {#snippet icon()}<Icon name="chevron-right" />{/snippet}
    </Button>
  </div>
  <div
    class="cells"
    role="group"
    aria-label="{label}, {title}"
    bind:this={grid}
  >
    {#each weekdays as w, i (i)}
      <abbr class="weekday" title={w.long} aria-hidden="true">{w.short}</abbr>
    {/each}
    {#each weeks.flat() as date (date)}
      {#if !inMonth(date)}
        <span class="cell blank"></span>
      {:else}
        {@const future = later(date)}
        {@const state = future ? undefined : day(date)}
        {@const text = name(date, state)}
        {@const n = fromISODate(date)!.getDate()}
        {#if onselect}
          <button
            type="button"
            class="cell {state ?? 'future'}"
            class:today={date === today}
            data-date={date}
            aria-label={text}
            title={text}
            disabled={future}
            tabindex={date === current ? 0 : -1}
            onkeydown={(event) => onkeydown(event, date)}
            onclick={() => {
              focused = date;
              onselect(date);
            }}
          >
            {n}
          </button>
        {:else}
          <span
            class="cell {state ?? 'future'}"
            class:today={date === today}
            data-date={date}
            role="img"
            aria-label={text}
            title={text}
          >
            {n}
          </span>
        {/if}
      {/if}
    {/each}
  </div>
</div>

<style>
  .mica-month-grid {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--mica-space-1);
  }
  .title {
    flex: 1;
    min-width: 0;
    font: var(--mica-type-label);
  }
  .cells {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: var(--mica-space-1);
    justify-items: center;
  }
  .weekday {
    padding-bottom: 2px;
    color: var(--mica-text-3);
    font: var(--mica-weight-medium) var(--mica-font-size-xs) / 1
      var(--mica-font-sans);
    text-decoration: none;
  }
  .cell {
    display: grid;
    place-items: center;
    width: min(40px, 100%);
    aspect-ratio: 1;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--mica-gray-3);
    color: var(--mica-text-2);
    font: var(--mica-weight-medium) var(--mica-font-size-sm) / 1
      var(--mica-font-sans);
    font-variant-numeric: tabular-nums;
  }
  .cell.blank {
    background: none;
  }
  button.cell {
    cursor: pointer;
    transition: background var(--mica-duration-fast) var(--mica-ease);
  }
  button.cell:hover:not(:disabled) {
    outline: var(--mica-line-width) solid var(--mica-line-strong);
    outline-offset: 1px;
  }
  button.cell:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .cell.some {
    background: color-mix(
      in srgb,
      var(--done, var(--mica-accent)) 30%,
      transparent
    );
    color: var(--mica-text);
  }
  .cell.done {
    background: var(--done, var(--mica-accent));
    color: var(--on-done, var(--mica-on-accent));
    font-weight: var(--mica-weight-semibold);
  }
  .cell.skipped {
    background: repeating-linear-gradient(
      -45deg,
      var(--mica-gray-6) 0 1px,
      var(--mica-gray-3) 1px 5px
    );
  }
  .cell.off {
    background: none;
    color: var(--mica-text-3);
  }
  /* A day inside the grid only greys its text, as a disabled list item
     does, so later days look the same with or without onselect. */
  .cell.future,
  button.cell:disabled {
    opacity: 1;
    background: none;
    color: var(--mica-text-disabled);
    cursor: default;
  }
  .cell.today {
    box-shadow: inset 0 0 0 2px var(--mica-text);
  }
  .cell.done.today {
    box-shadow:
      inset 0 0 0 2px var(--done, var(--mica-accent)),
      inset 0 0 0 4px var(--mica-bg);
  }
</style>
