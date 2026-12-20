<script lang="ts" module>
  /**
   * Where an item sits: a day, and a start and length for a timed one. With
   * no `start` the item sits in the all-day lane.
   */
  export interface TimeGridSlot {
    /** "YYYY-MM-DD". */
    date: string;
    /** "HH:MM", 24-hour. Leave it out for an all-day item. */
    start?: string;
    /** Length in minutes. Default 30. */
    minutes?: number;
  }

  /** What a `block` snippet is told about the item it draws. */
  export interface TimeGridBlockState {
    /** Where the item is drawn: its slot as given. */
    slot: TimeGridSlot;
    /** The item is the open or picked one (`selected`). */
    selected: boolean;
    /** Drawn short: under about 40 minutes tall. */
    short: boolean;
    /** In the all-day lane. */
    allDay: boolean;
  }

  /** The words a TimeGrid shows and says of its own. Pass any of them in `labels`. */
  export interface TimeGridLabels {
    /** Beside the all-day lane. */
    allDay: string;
    /** Today's header, for screen readers, given its date ("Mon, Dec 7"). */
    today: (date: string) => string;
  }
</script>

<script lang="ts" generics="T">
  import { onMount, type Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import CalendarBlock from "./CalendarBlock.svelte";
  import { fromISODate, splitTime, toISODate } from "../utils/dates";
  import { dateTimeFormat, withLabels } from "../utils/locale";
  import { fromMinutes, layoutTimeBlocks, toMinutes } from "./time-layout";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "id"
  > & {
    /** Name of the grid, for screen readers ("Calendar"). */
    label: string;
    /** The days shown, one column each, "YYYY-MM-DD": one for a day view, seven for a week. */
    dates: string[];
    items: T[];
    /** A stable id for an item. */
    id: (item: T) => string;
    /** Where an item sits: its day, and its start and length when timed. */
    place: (item: T) => TimeGridSlot;
    /** An item's title, for the default block. */
    title: (item: T) => string;
    /** Draws an item, in place of the default CalendarBlock; it fills the item's box. */
    block?: Snippet<[T, TimeGridBlockState]>;
    /** A day's header, in place of the weekday and date. */
    dayHeader?: Snippet<[string]>;
    /** A click, tap or Enter on an item. With it, items are buttons. */
    onopen?: (item: T) => void;
    /** The open or picked item, by id. */
    selected?: string;
    /** First hour shown, 0 to 23. Default 0. */
    startHour?: number;
    /** Hour the grid ends at, 1 to 24. Default 24. */
    endHour?: number;
    /** "HH:MM" scrolled to the top on mount. Default an hour before now when today is shown, else 08:00. */
    scrollTo?: string;
    /** Today, "YYYY-MM-DD". Default: the real today. Pass it when rendering on the server. */
    today?: string;
    /** The time of the now line. Default the real clock, read after mount and each minute. */
    now?: Date;
    /** 12 writes 9 AM, 24 writes 09:00. Default: the clock `locale` uses, or 12 with no locale. */
    hourCycle?: 12 | 24;
    /** Language for weekdays and times ("de"). Default English. */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `allDay`: "All day"; `today`: (date) => `Today, ${date}`.
     */
    labels?: Partial<TimeGridLabels>;
    class?: ClassValue;
    /** The root element, which scrolls: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    label,
    dates,
    items,
    id,
    place,
    title,
    block,
    dayHeader,
    onopen,
    selected,
    startHour = 0,
    endHour = 24,
    scrollTo,
    today = toISODate(new Date()),
    now,
    hourCycle,
    locale,
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<TimeGridLabels>(
      { allDay: "All day", today: (date) => `Today, ${date}` },
      labels,
    ),
  );

  const first = $derived(Math.max(0, Math.min(startHour, 23)) * 60);
  const last = $derived(Math.max(first + 60, Math.min(endHour, 24) * 60));
  const hours = $derived(
    Array.from({ length: (last - first) / 60 }, (_, i) => first / 60 + i),
  );

  const lang = $derived(locale ?? "en");
  const clock = $derived<{ hourCycle?: "h12" | "h23" }>(
    hourCycle ? { hourCycle: hourCycle === 12 ? "h12" : "h23" } : {},
  );
  const hourText = (hour: number) =>
    dateTimeFormat(lang, { hour: "numeric", ...clock }).format(
      new Date(2000, 0, 1, hour),
    );

  /** The fewest minutes an item is drawn as. */
  const MIN = 25;

  /** Each timed item, placed in its day column and lane. */
  type Placed = {
    item: T;
    key: string;
    slot: TimeGridSlot;
    /** Top and height in hours from the grid's first hour. */
    top: number;
    length: number;
    column: number;
    columns: number;
    short: boolean;
  };

  const timed = $derived.by(() => {
    const byDate = new Map<string, Placed[]>(dates.map((d) => [d, []]));
    for (const item of items) {
      const s = place(item);
      const list = byDate.get(s.date);
      if (!list || !splitTime(s.start)) continue;
      const start = toMinutes(s.start!);
      const end = start + Math.max(s.minutes ?? 30, 0);
      // Clip to the hours shown; an item outside them isn't drawn.
      const top = Math.max(start, first);
      // Drawn at least MIN long, so a short item still has room for a line.
      const bottom = Math.min(Math.max(end, start + MIN), last);
      if (bottom <= first || top >= last) continue;
      list.push({
        item,
        key: id(item),
        slot: s,
        top: (top - first) / 60,
        length: (bottom - top) / 60,
        column: 0,
        columns: 1,
        short: bottom - top < 40,
      });
    }
    for (const list of byDate.values()) {
      list.sort((a, b) => a.top - b.top || b.length - a.length);
      const lanes = layoutTimeBlocks(
        list,
        (p) => ({ start: p.top * 60, end: (p.top + p.length) * 60 }),
        MIN,
      );
      list.forEach((p, i) => Object.assign(p, lanes[i]));
    }
    return byDate;
  });

  const allDay = $derived.by(() => {
    const byDate = new Map<
      string,
      { item: T; key: string; slot: TimeGridSlot }[]
    >(dates.map((d) => [d, []]));
    for (const item of items) {
      const s = place(item);
      if (splitTime(s.start)) continue;
      byDate.get(s.date)?.push({ item, key: id(item), slot: s });
    }
    return byDate;
  });
  const hasAllDay = $derived([...allDay.values()].some((l) => l.length));

  /** The clock for the now line: the `now` prop, or the real one after mount. */
  let tick = $state<Date>();
  const current = $derived(now ?? tick);
  const nowAt = $derived.by(() => {
    if (!current || !dates.includes(toISODate(current))) return undefined;
    const m = current.getHours() * 60 + current.getMinutes();
    return m < first || m > last ? undefined : (m - first) / 60;
  });

  let body = $state<HTMLElement>();
  onMount(() => {
    tick = new Date();
    const timer = setInterval(() => (tick = new Date()), 60_000);
    const at =
      scrollTo && splitTime(scrollTo)
        ? toMinutes(scrollTo)
        : dates.includes(today) && tick
          ? tick.getHours() * 60 + tick.getMinutes() - 60
          : 8 * 60;
    if (ref && body) {
      const hour = body.offsetHeight / ((last - first) / 60);
      // A little above the hour, so its label clears the sticky header.
      ref.scrollTop = Math.max(0, ((at - first) / 60) * hour - 8);
    }
    return () => clearInterval(timer);
  });

  function dayName(date: string) {
    const d = fromISODate(date)!;
    const text = d.toLocaleDateString(lang, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return date === today ? words.today(text) : text;
  }

  function keydown(event: KeyboardEvent, item: T) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onopen?.(item);
  }
</script>

{#snippet drawn(item: T, state: TimeGridBlockState)}
  {#if block}
    {@render block(item, state)}
  {:else}
    <CalendarBlock
      title={title(item)}
      start={state.slot.start}
      end={state.slot.start && !state.allDay
        ? fromMinutes(toMinutes(state.slot.start) + (state.slot.minutes ?? 30))
        : undefined}
      short={state.short}
      selected={state.selected}
      {hourCycle}
      locale={lang}
    />
  {/if}
{/snippet}

{#snippet itemBox(
  item: T,
  key: string,
  state: TimeGridBlockState,
  style: string,
)}
  {#if onopen}
    <div
      class="mica-time-grid-item"
      role="button"
      tabindex="0"
      data-item={key}
      {style}
      onclick={() => onopen?.(item)}
      onkeydown={(event) => keydown(event, item)}
    >
      {@render drawn(item, state)}
    </div>
  {:else}
    <div class="mica-time-grid-item" data-item={key} {style}>
      {@render drawn(item, state)}
    </div>
  {/if}
{/snippet}

<div
  {...rest}
  bind:this={ref}
  role="group"
  aria-label={label}
  class={["mica-time-grid", className]}
  style:--days={dates.length}
>
  <div class="mica-time-grid-head">
    <span class="mica-time-grid-corner"></span>
    {#each dates as date (date)}
      {@const d = fromISODate(date)!}
      <div
        class="mica-time-grid-day"
        class:today={date === today}
        aria-label={dayHeader ? undefined : dayName(date)}
      >
        {#if dayHeader}
          {@render dayHeader(date)}
        {:else}
          <span class="mica-time-grid-weekday" aria-hidden="true">
            {d.toLocaleDateString(lang, { weekday: "short" })}
          </span>
          <span class="mica-time-grid-date" aria-hidden="true">
            {d.getDate()}
          </span>
        {/if}
      </div>
    {/each}
    {#if hasAllDay}
      <span class="mica-time-grid-all-day-label">{words.allDay}</span>
      {#each dates as date (date)}
        <div class="mica-time-grid-all-day" data-date={date}>
          {#each allDay.get(date) ?? [] as { item, key, slot: s } (key)}
            {@render itemBox(
              item,
              key,
              {
                slot: s,
                selected: key === selected,
                short: true,
                allDay: true,
              },
              "",
            )}
          {/each}
        </div>
      {/each}
    {/if}
  </div>
  <div
    class="mica-time-grid-body"
    bind:this={body}
    style:--hours={hours.length}
  >
    <div class="mica-time-grid-axis" aria-hidden="true">
      {#each hours as hour, i (hour)}
        {#if i > 0}
          <span class="mica-time-grid-hour" style:--at={i}>
            {hourText(hour)}
          </span>
        {/if}
      {/each}
    </div>
    {#each dates as date (date)}
      <div
        class="mica-time-grid-column"
        class:today={date === today}
        data-date={date}
      >
        {#each timed.get(date) ?? [] as p (p.key)}
          {@render itemBox(
            p.item,
            p.key,
            {
              slot: p.slot,
              selected: p.key === selected,
              short: p.short,
              allDay: false,
            },
            `--top: ${p.top}; --length: ${p.length}; --column: ${p.column}; --columns: ${p.columns}`,
          )}
        {/each}
        {#if nowAt !== undefined && current && date === toISODate(current)}
          <span class="mica-time-grid-now" style:--at={nowAt} aria-hidden="true"
          ></span>
        {/if}
      </div>
    {/each}
  </div>
</div>

<style>
  @layer mica {
    .mica-time-grid {
      --hour: var(--mica-time-grid-hour);
      --axis: var(--mica-time-grid-axis-width);
      --columns-template: var(--axis) repeat(var(--days), minmax(0, 1fr));
      position: relative;
      min-height: 0;
      overflow: auto;
      overscroll-behavior: contain;
      background: var(--mica-surface);
      color: var(--mica-text);
    }
    .mica-time-grid-head {
      position: sticky;
      top: 0;
      z-index: 2;
      display: grid;
      grid-template-columns: var(--columns-template);
      border-bottom: var(--mica-line-width) solid var(--mica-line);
      background: var(--mica-surface);
    }
    .mica-time-grid-day {
      display: flex;
      align-items: baseline;
      gap: var(--mica-space-1);
      min-width: 0;
      padding: var(--mica-space-2);
      overflow: hidden;
      white-space: nowrap;
      font: var(--mica-type-small);
    }
    .mica-time-grid-weekday {
      color: var(--mica-text-2);
      font-weight: var(--mica-weight-medium);
    }
    .mica-time-grid-date {
      color: var(--mica-text-3);
      font-variant-numeric: tabular-nums;
    }
    .mica-time-grid-day.today .mica-time-grid-weekday,
    .mica-time-grid-day.today .mica-time-grid-date {
      color: var(--mica-time-grid-now);
    }
    .mica-time-grid-all-day-label {
      align-self: start;
      padding: 6px var(--mica-space-2) 0 0;
      color: var(--mica-text-3);
      font: var(--mica-type-caption);
      text-align: right;
    }
    .mica-time-grid-all-day {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      max-height: calc(var(--hour) * 1.5);
      padding: 2px;
      overflow-y: auto;
      border-left: var(--mica-line-width) solid var(--mica-line);
    }
    .mica-time-grid-all-day > .mica-time-grid-item {
      flex: none;
      height: 22px;
    }
    .mica-time-grid-body {
      position: relative;
      display: grid;
      grid-template-columns: var(--columns-template);
      height: calc(var(--hour) * var(--hours));
    }
    .mica-time-grid-axis {
      position: relative;
    }
    .mica-time-grid-hour {
      position: absolute;
      top: calc(var(--hour) * var(--at));
      right: var(--mica-space-2);
      color: var(--mica-text-3);
      font: var(--mica-type-caption);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      transform: translateY(-50%);
    }
    .mica-time-grid-column {
      position: relative;
      min-width: 0;
      border-left: var(--mica-line-width) solid var(--mica-line);
      background-image: linear-gradient(
        to bottom,
        var(--mica-line) var(--mica-line-width),
        transparent var(--mica-line-width)
      );
      background-size: 100% var(--hour);
    }
    .mica-time-grid-column > .mica-time-grid-item {
      position: absolute;
      top: calc(var(--hour) * var(--top) + 1px);
      left: calc((100% - 4px) * var(--column) / var(--columns) + 2px);
      width: calc((100% - 4px) / var(--columns) - 2px);
      height: calc(var(--hour) * var(--length) - 2px);
    }
    .mica-time-grid-item {
      /* A size container: a CalendarBlock inside goes to one line when short. */
      container-type: size;
      min-width: 0;
      border-radius: var(--mica-radius-sm);
      outline: none;
    }
    .mica-time-grid-item[role="button"] {
      cursor: pointer;
    }
    .mica-time-grid-item:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 1px;
      z-index: 1;
    }
    .mica-time-grid-now {
      position: absolute;
      top: calc(var(--hour) * var(--at));
      left: 0;
      right: 0;
      z-index: 1;
      height: 2px;
      margin-top: -1px;
      background: var(--mica-time-grid-now);
      pointer-events: none;
    }
    .mica-time-grid-now::before {
      content: "";
      position: absolute;
      left: -4px;
      top: -3px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: inherit;
    }
  }
</style>
