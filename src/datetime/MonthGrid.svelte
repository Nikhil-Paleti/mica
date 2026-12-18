<script module lang="ts">
  import type { DayLabels } from "./day-grid.svelte";

  /** The words a MonthGrid says of its own. Pass any of them in `labels`. */
  export interface MonthGridLabels extends DayLabels {
    previousMonth: string;
    nextMonth: string;
  }
</script>

<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Button from "../inputs/Button.svelte";
  import { colorShades } from "../foundations/color";
  import { addMonths, fromISODate, monthGrid, toISODate } from "../utils/dates";
  import Icon from "../icons/Icon.svelte";
  import {
    cellOf,
    dayLabels,
    dayName,
    DayNav,
    levelOf,
    type DayLevel,
    type GridDay,
    type WeekStart,
  } from "./day-grid.svelte";
  import { withLabels } from "../utils/locale";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color" | "onselect"
  > {
    /** What the calendar shows, for screen readers ("Reading"). */
    label: string;
    /**
     * Each day's level: 0 (nothing) to 1 (all of it), "rest" for a day left
     * out on purpose, null for a day that doesn't count. Days after `max`
     * show none.
     */
    day: (date: string) => DayLevel;
    /** Any day in the month shown, "YYYY-MM-DD". Bindable; the arrows change it. Default: today. */
    month?: string;
    /** Today, "YYYY-MM-DD". Default: the real today. Pass it when rendering on the server, where the clock and time zone are the server's. */
    today?: string;
    /** Days after this are faded and can't be pressed. Default: today. Pass "" for no limit. */
    max?: string;
    /** The day weeks start on: 0 Sunday, 1 Monday, up to 6 Saturday. */
    weekStart?: WeekStart;
    /** Fill for done days: a label hue name or any CSS color. Default accent. */
    color?: string;
    /** Each day's name for screen readers and the hover tooltip. Default the date and its level ("Today, Mon, Dec 7: 50%"). */
    describeDay?: (day: GridDay) => string;
    /** Called when a day is pressed. With it, days are buttons you move between with the arrow keys. */
    onselect?: (date: string) => void;
    /**
     * A second action on a day, like skipping it: Alt-click, Alt+Enter, or a
     * long press on a touch screen. With it, days are buttons too.
     */
    onalternate?: (date: string) => void;
    /** What `onalternate` does, for screen readers and the hover tooltip ("Skip"). */
    alternateLabel?: string;
    /** Language for month and weekday names and percents ("de"). Default the browser's. */
    locale?: string;
    /**
     * Its words for a day, for another language; each one left out stays
     * English. `today`: (date) => `Today, ${date}`; `nothing`: "nothing";
     * `full`: "full"; `rest`: "rest"; `notCounted`: "not counted". A part
     * is a percent, written in `locale` when it is given. Also
     * `previousMonth`: "Previous month", `nextMonth`: "Next month".
     */
    labels?: Partial<MonthGridLabels>;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    label,
    day,
    today = toISODate(new Date()),
    month = $bindable(),
    max,
    weekStart = 1,
    color,
    describeDay,
    onselect,
    onalternate,
    alternateLabel,
    locale,
    labels,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<MonthGridLabels>(
      {
        ...dayLabels,
        previousMonth: "Previous month",
        nextMonth: "Next month",
      },
      labels,
    ),
  );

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

  /** A day's name; a later day has no level, only its date. */
  function name(date: string, given: DayLevel | undefined) {
    if (given !== undefined) {
      return dayName(date, given, today, {
        locale,
        labels: words,
        sayToday: true,
        describeDay,
      });
    }
    return fromISODate(date)!.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }

  function go(months: number) {
    month = addMonths(`${monthKey}-01`, months);
  }

  let grid = $state<HTMLElement>();
  const days = $derived(weeks.flat().filter(inMonth));
  const pressable = $derived(days.filter((d) => !later(d)));
  // A long press on a touch screen is the second action; the click that
  // follows it is dropped.
  let timer = 0;
  let held = false;
  let touch = false;
  function hold(event: PointerEvent, date: string) {
    held = false;
    touch = event.pointerType === "touch";
    if (!touch || !onalternate) return;
    timer = window.setTimeout(() => {
      held = true;
      nav.focused = date;
      onalternate(date);
    }, 500);
  }
  const letGo = () => clearTimeout(timer);
  function press(event: MouseEvent, date: string) {
    nav.focused = date;
    if (held) held = false;
    else if (event.altKey && onalternate) onalternate(date);
    else onselect?.(date);
  }
  function keys(event: KeyboardEvent, date: string) {
    if (event.altKey && event.key === "Enter" && onalternate) {
      event.preventDefault();
      onalternate(date);
    } else nav.keydown(event, date);
  }
  const uid = $props.id();
  const alternate = $derived(
    onalternate && alternateLabel ? `Alt-click: ${alternateLabel}` : undefined,
  );

  const nav = new DayNav({
    range: () =>
      pressable.length ? [pressable[0]!, pressable.at(-1)!] : undefined,
    home: () => today,
    root: () => grid,
  });
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-month-grid", className]}
  style:--done={shades?.fill}
  style:--on-done={shades?.on}
>
  <div class="mica-month-grid-head">
    <span class="mica-month-grid-title" aria-live="polite">{title}</span>
    <Button variant="ghost" label={words.previousMonth} onclick={() => go(-1)}>
      {#snippet icon()}<Icon name="chevron-left" />{/snippet}
    </Button>
    <Button
      variant="ghost"
      label={words.nextMonth}
      disabled={!canNext}
      onclick={() => go(1)}
    >
      {#snippet icon()}<Icon name="chevron-right" />{/snippet}
    </Button>
  </div>
  <div
    class="mica-month-grid-cells"
    role="group"
    aria-label="{label}, {title}"
    bind:this={grid}
  >
    {#each weekdays as w, i (i)}
      <abbr class="mica-month-grid-weekday" title={w.long} aria-hidden="true">
        {w.short}
      </abbr>
    {/each}
    {#each weeks.flat() as date (date)}
      {#if !inMonth(date)}
        <span class="mica-month-grid-cell blank"></span>
      {:else}
        {@const future = later(date)}
        {@const given = future ? undefined : day(date)}
        {@const cell = given === undefined ? undefined : cellOf(levelOf(given))}
        {@const text = name(date, given)}
        {@const n = fromISODate(date)!.getDate()}
        {#if onselect || onalternate}
          <button
            type="button"
            class="mica-month-grid-cell {cell?.kind ?? 'future'}"
            class:today={date === today}
            style:--level={cell?.level}
            data-date={date}
            aria-label={text}
            aria-keyshortcuts={onalternate ? "Alt+Enter" : undefined}
            aria-describedby={alternate ? `${uid}-alternate` : undefined}
            title={alternate ? `${text}\n${alternate}` : text}
            disabled={future}
            tabindex={date === nav.current ? 0 : -1}
            onkeydown={(event) => keys(event, date)}
            onclick={(event) => press(event, date)}
            onpointerdown={(event) => hold(event, date)}
            onpointerup={letGo}
            onpointercancel={letGo}
            onpointerleave={letGo}
            oncontextmenu={(event) => {
              // A long press opens no menu over the day.
              if (touch && onalternate) event.preventDefault();
            }}
          >
            {n}
          </button>
        {:else}
          <span
            class="mica-month-grid-cell {cell?.kind ?? 'future'}"
            class:today={date === today}
            style:--level={cell?.level}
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
  {#if alternate}<span id="{uid}-alternate" hidden>{alternate}</span>{/if}
</div>

<style>
  @layer mica {
    .mica-month-grid {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-2);
      min-width: 0;
    }
    .mica-month-grid-head {
      display: flex;
      align-items: center;
      gap: var(--mica-space-1);
    }
    .mica-month-grid-title {
      flex: 1;
      min-width: 0;
      font: var(--mica-type-label);
    }
    .mica-month-grid-cells {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: var(--mica-space-1);
      justify-items: center;
    }
    .mica-month-grid-weekday {
      padding-bottom: 2px;
      color: var(--mica-text-3);
      font: var(--mica-weight-medium) var(--mica-font-size-xs) / 1
        var(--mica-font-sans);
      text-decoration: none;
    }
    .mica-month-grid-cell {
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
    .mica-month-grid-cell.blank {
      background: none;
    }
    button.mica-month-grid-cell {
      -webkit-touch-callout: none;
      user-select: none;
      cursor: pointer;
      transition: background var(--mica-duration-fast) var(--mica-ease);
    }
    button.mica-month-grid-cell:hover:not(:disabled) {
      outline: var(--mica-line-width) solid var(--mica-line-strong);
      outline-offset: 1px;
    }
    button.mica-month-grid-cell:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    /* A partial day deepens with its level: 30% at half. */
    .mica-month-grid-cell.some {
      background: color-mix(
        in srgb,
        var(--done, var(--mica-accent)) calc(15% + var(--level, 0.5) * 30%),
        transparent
      );
      color: var(--mica-text);
    }
    .mica-month-grid-cell.done {
      background: var(--done, var(--mica-accent));
      color: var(--on-done, var(--mica-on-accent));
      font-weight: var(--mica-weight-semibold);
    }
    .mica-month-grid-cell.skipped {
      background: repeating-linear-gradient(
        -45deg,
        var(--mica-gray-6) 0 1px,
        var(--mica-gray-3) 1px 5px
      );
    }
    .mica-month-grid-cell.off {
      background: none;
      color: var(--mica-text-3);
    }
    /* A day inside the grid only greys its text, as a disabled list item
     does, so later days look the same with or without onselect. */
    .mica-month-grid-cell.future,
    button.mica-month-grid-cell:disabled {
      opacity: 1;
      background: none;
      color: var(--mica-text-disabled);
      cursor: default;
    }
    .mica-month-grid-cell.today {
      box-shadow: inset 0 0 0 2px var(--mica-text);
    }
    .mica-month-grid-cell.done.today {
      box-shadow:
        inset 0 0 0 2px var(--done, var(--mica-accent)),
        inset 0 0 0 4px var(--mica-bg);
    }
  }
</style>
