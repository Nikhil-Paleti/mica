<script module lang="ts">
  import type { DayLabels } from "./day-grid.svelte";

  /** The words a MonthGrid says of its own. Pass any of them in `labels`. */
  export interface MonthGridLabels extends DayLabels {
    previousMonth: string;
    nextMonth: string;
    /** The button past a full day's chips, for screen readers: (2) => "2 more". */
    more: (count: number) => string;
  }

  /** A thing on a day, drawn as a chip. Pass your own type with more fields: the callbacks get it back. */
  export interface MonthGridItem {
    /** Unique among the day's items. */
    id: string;
    title: string;
    /** A label hue, a state (ok, warn, danger, info) or any CSS color: a soft fill and a bar on the left. Default gray. */
    color?: string;
  }
</script>

<script lang="ts" generics="T extends MonthGridItem">
  import type { Snippet } from "svelte";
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
  import { formatNumber, withLabels } from "../utils/locale";
  import "../utils/visually-hidden.css";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color" | "onselect"
  > {
    /** What the calendar shows, for screen readers ("Reading"). */
    label: string;
    /**
     * Each day's level: 0 (nothing) to 1 (all of it), "rest" for a day left
     * out on purpose, null for a day that doesn't count. Days after `max`
     * show none. Leave it out for plain day numbers, as a calendar with
     * `items` may.
     */
    day?: (date: string) => DayLevel;
    /**
     * The things on each day, drawn as chips under its number in the order
     * given. With it the days grow into boxes, for a month calendar. When
     * days are under about 56px wide (a grid under 400px), chips become thin
     * bars and a press anywhere in a box picks the day.
     */
    items?: (date: string) => readonly T[];
    /** Chips a day shows. Past it, the last row says how many more ("+2"). Default 3. */
    maxItems?: number;
    /** Draws a chip's inside in place of its title, e.g. a StatusIcon and the title. */
    chip?: Snippet<[T]>;
    /** Called when a chip is pressed. With it, chips are buttons; Tab reaches the chips of the focused day. */
    onopen?: (item: T, date: string) => void;
    /** Called when a day's "+2" is pressed. Default: `onselect` for that day. */
    onmore?: (date: string) => void;
    /** Any day in the month shown, "YYYY-MM-DD". Bindable; the arrows change it. Default: today. */
    month?: string;
    /** Today, "YYYY-MM-DD". Default: the real today. Pass it when rendering on the server, where the clock and time zone are the server's. */
    today?: string;
    /** Days after this are faded and can't be pressed. Default: today. Pass "" for no limit. */
    max?: string;
    /** The day weeks start on: 0 Sunday, 1 Monday, up to 6 Saturday. */
    weekStart?: WeekStart;
    /** Fill for done days: a label hue name or any CSS color. Default accent. Chips take their own `color`. */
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
     * `previousMonth`: "Previous month", `nextMonth`: "Next month",
     * `more`: (count) => `${count} more`.
     */
    labels?: Partial<MonthGridLabels>;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    label,
    day,
    items,
    maxItems = 3,
    chip,
    onopen,
    onmore,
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
        more: (count) => `${count} more`,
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

  /** A day's name; a later day, or one with no `day`, has only its date. */
  function name(date: string, given: DayLevel | undefined) {
    if (given !== undefined) {
      return dayName(date, given, today, {
        locale,
        labels: words,
        sayToday: true,
        describeDay,
      });
    }
    const when = fromISODate(date)!.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return date === today && !later(date) ? words.today(when) : when;
  }

  /** A day's chips: up to `maxItems`, the last row given to "+N" when more. */
  function chipsOf(date: string) {
    const all = items?.(date) ?? [];
    const room = Math.max(1, maxItems);
    const shown = all.length > room ? all.slice(0, room - 1) : all;
    return { shown, more: all.length - shown.length };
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
  /** A press in a day's box, off its buttons, picks the day. */
  function pressBox(event: MouseEvent, date: string) {
    if ((event.target as Element).closest("button") || later(date)) return;
    nav.focused = date;
    onselect?.(date);
  }
  const dayButtons = $derived(!!(onselect || onalternate));
  /** A chip is in the tab order on the focused day, or everywhere when days can't be focused. */
  const chipTab = (date: string) =>
    !dayButtons || date === nav.current ? 0 : -1;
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

{#snippet number(date: string)}
  {@const future = later(date)}
  {@const given = future || !day ? undefined : day(date)}
  {@const cell = given === undefined ? undefined : cellOf(levelOf(given))}
  {@const kind = future ? "future" : (cell?.kind ?? "plain")}
  {@const text = name(date, given)}
  {@const n = fromISODate(date)!.getDate()}
  {#if onselect || onalternate}
    <button
      type="button"
      class="mica-month-grid-cell {kind}"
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
      class="mica-month-grid-cell {kind}"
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
{/snippet}

<div
  {...rest}
  bind:this={ref}
  class={["mica-month-grid", className]}
  class:boxes={!!items}
  style:--done={shades?.fill}
  style:--on-done={shades?.on}
  style:--rows={items ? Math.max(1, maxItems) : undefined}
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
      {:else if items}
        {@const { shown: list, more } = chipsOf(date)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <div
          class="mica-month-grid-day"
          class:pressable={!!onselect && !later(date)}
          onclick={(event) => pressBox(event, date)}
        >
          {@render number(date)}
          {#if list.length || more}
            <ul class="mica-month-grid-items">
              {#each list as item (item.id)}
                {@const shades = item.color
                  ? colorShades(item.color)
                  : undefined}
                <li>
                  {#if onopen}
                    <button
                      type="button"
                      class="mica-month-grid-item"
                      class:bar={!!shades}
                      style:--hue={shades?.fill}
                      style:--hue-soft={shades?.soft}
                      title={item.title}
                      tabindex={chipTab(date)}
                      onclick={() => onopen(item, date)}
                    >
                      {#if chip}{@render chip(item)}{:else}{item.title}{/if}
                    </button>
                  {:else}
                    <span
                      class="mica-month-grid-item"
                      class:bar={!!shades}
                      style:--hue={shades?.fill}
                      style:--hue-soft={shades?.soft}
                      title={item.title}
                    >
                      {#if chip}{@render chip(item)}{:else}{item.title}{/if}
                    </span>
                  {/if}
                </li>
              {/each}
              {#if more}
                {@const said = words.more(more)}
                {@const shown = `+${locale ? formatNumber(more, locale) : more}`}
                <li>
                  {#if onmore || onselect}
                    <button
                      type="button"
                      class="mica-month-grid-more"
                      aria-label={said}
                      title={said}
                      tabindex={chipTab(date)}
                      onclick={() => (onmore ? onmore(date) : onselect?.(date))}
                    >
                      {shown}
                    </button>
                  {:else}
                    <span class="mica-month-grid-more" title={said}>
                      <span aria-hidden="true">{shown}</span>
                      <span class="mica-visually-hidden">{said}</span>
                    </span>
                  {/if}
                </li>
              {/if}
            </ul>
          {/if}
        </div>
      {:else}
        {@render number(date)}
      {/if}
    {/each}
  </div>
  {#if alternate}<span id="{uid}-alternate" hidden>{alternate}</span>{/if}
</div>

<style>
  @layer mica {
    /* Material 3's date picker: a title-small month, compact weekday
       headers in body-small, and days as 40px circles in body-large; today
       a 1px primary ring with primary text, a full day the primary fill. */
    .mica-month-grid {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-2);
      min-width: 0;
      color: var(--mica-on-surface);
    }
    .mica-month-grid-head {
      display: flex;
      align-items: center;
      gap: var(--mica-space-1);
    }
    .mica-month-grid-title {
      flex: 1;
      min-width: 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
    }
    .mica-month-grid-cells {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: var(--mica-space-1);
      justify-items: center;
    }
    .mica-month-grid-weekday {
      padding-bottom: var(--mica-space-1);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      text-decoration: none;
    }
    .mica-month-grid-cell {
      position: relative;
      display: grid;
      place-items: center;
      width: min(var(--mica-control-md), 100%);
      aspect-ratio: 1;
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface-container-highest);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: 0;
      font-variant-numeric: tabular-nums;
    }
    .mica-month-grid-cell.blank {
      background: none;
    }
    button.mica-month-grid-cell {
      -webkit-touch-callout: none;
      user-select: none;
      cursor: pointer;
    }
    /* State layers: the day's own text color at 8% on hover, 12% pressed. */
    button.mica-month-grid-cell::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0;
      transition: opacity var(--mica-duration-short2)
        var(--mica-easing-standard);
      pointer-events: none;
    }
    button.mica-month-grid-cell:hover:not(:disabled)::after {
      opacity: var(--mica-state-hover);
    }
    button.mica-month-grid-cell:active:not(:disabled)::after {
      opacity: var(--mica-state-pressed);
    }
    button.mica-month-grid-cell:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    /* A partial day deepens with its level: 30% at half. */
    .mica-month-grid-cell.some {
      background: color-mix(
        in srgb,
        var(--done, var(--mica-primary)) calc(15% + var(--level, 0.5) * 30%),
        transparent
      );
    }
    .mica-month-grid-cell.done {
      background: var(--done, var(--mica-primary));
      color: var(--on-done, var(--mica-on-primary));
    }
    .mica-month-grid-cell.skipped {
      background: repeating-linear-gradient(
        -45deg,
        var(--mica-outline-variant) 0 1px,
        var(--mica-surface-container-highest) 1px 5px
      );
    }
    .mica-month-grid-cell.off {
      background: none;
      color: var(--mica-on-surface-variant);
    }
    .mica-month-grid-cell.plain {
      background: none;
    }
    /* A day inside the grid only greys its text, as a disabled list item
     does, so later days look the same with or without onselect. */
    .mica-month-grid-cell.future,
    button.mica-month-grid-cell:disabled {
      opacity: 1;
      background: none;
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: default;
    }
    /* Today: a 1px ring and text in the grid's color (primary by default). */
    .mica-month-grid-cell.today {
      box-shadow: inset 0 0 0 var(--mica-line-width)
        var(--done, var(--mica-primary));
      color: var(--done, var(--mica-primary));
    }
    .mica-month-grid-cell.some.today {
      color: var(--mica-on-surface);
    }
    /* Today filled: a ring of the page between the fill and its edge. */
    .mica-month-grid-cell.done.today {
      box-shadow:
        inset 0 0 0 var(--mica-line-width) var(--done, var(--mica-primary)),
        inset 0 0 0 calc(var(--mica-line-width) * 3) var(--mica-surface);
      color: var(--on-done, var(--mica-on-primary));
    }

    /* A month calendar: each day a box with its number and its chips, as
       Google Calendar's month view. */
    .boxes .mica-month-grid-cells {
      container-type: inline-size;
      column-gap: 0;
      row-gap: 0;
      justify-items: stretch;
    }
    .boxes .mica-month-grid-weekday {
      justify-self: center;
      padding-bottom: var(--mica-space-1);
    }
    .boxes .mica-month-grid-cell.blank {
      width: auto;
      aspect-ratio: auto;
      border-radius: 0;
      border-top: var(--mica-line-width) solid var(--mica-outline-variant);
    }
    .mica-month-grid-day {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      /* Room for the number and every row of chips, so rows stay even. */
      min-height: calc(28px + var(--rows, 3) * 20px);
      padding: 2px 2px var(--mica-space-1);
      border-top: var(--mica-line-width) solid var(--mica-outline-variant);
    }
    .mica-month-grid-day.pressable {
      cursor: pointer;
    }
    .mica-month-grid-day > .mica-month-grid-cell {
      align-self: center;
      width: var(--mica-icon-xl);
      flex: none;
      font: var(--mica-type-label-medium);
      letter-spacing: 0;
    }
    .mica-month-grid-items {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .mica-month-grid-item,
    .mica-month-grid-more {
      display: block;
      box-sizing: border-box;
      width: 100%;
      height: 18px;
      padding: 0 var(--mica-space-1);
      overflow: hidden;
      border: 0;
      border-radius: var(--mica-shape-extra-small);
      color: var(--mica-on-surface);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      line-height: 18px;
      text-align: left;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-month-grid-item {
      background: var(--hue-soft, var(--mica-surface-container-highest));
    }
    .mica-month-grid-item.bar {
      box-shadow: inset 3px 0 0 var(--hue);
      padding-left: calc(var(--mica-space-1) + 3px);
    }
    .mica-month-grid-more {
      background: none;
      color: var(--mica-on-surface-variant);
    }
    button.mica-month-grid-item,
    button.mica-month-grid-more {
      cursor: pointer;
    }
    button.mica-month-grid-item:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        var(--hue-soft, var(--mica-surface-container-highest))
      );
    }
    button.mica-month-grid-more:hover {
      background: var(--mica-hover);
      color: var(--mica-on-surface);
    }
    button.mica-month-grid-item:focus-visible,
    button.mica-month-grid-more:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: -1px;
    }
    /* Days too narrow for words (under about 56px each): chips become thin bars,
     rows get shorter, and a press anywhere in a box picks the day. */
    @container (max-width: 400px) {
      .mica-month-grid-day {
        min-height: calc(28px + var(--rows, 3) * 6px);
      }
      .mica-month-grid-item {
        height: 4px;
        padding: 0;
        background: var(--hue, var(--mica-outline));
        box-shadow: none;
        font-size: 0;
        pointer-events: none;
      }
      .mica-month-grid-more {
        height: 14px;
        padding: 0;
        line-height: 14px;
        text-align: center;
        pointer-events: none;
      }
    }
  }
</style>
