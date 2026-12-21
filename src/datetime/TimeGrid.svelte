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
    /** How to move an item from the keyboard, read with each movable item. */
    help: string;
    /** Said after an item moves, given its new day and time ("Tue, Dec 8, 10:30 AM"). */
    moved: (when: string) => string;
    /** Said after an item's length changes, given its new end ("11:00 AM"). */
    resized: (end: string) => string;
  }
</script>

<script lang="ts" generics="T">
  import { onMount, type Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import CalendarBlock from "./CalendarBlock.svelte";
  import "../utils/visually-hidden.css";
  import { addDays, fromISODate, splitTime, toISODate } from "../utils/dates";
  import { dateTimeFormat, withLabels } from "../utils/locale";
  import { fromMinutes, layoutTimeBlocks, toMinutes } from "./time-layout";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "id" | "onresize"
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
    /**
     * Makes timed items movable: drag one (a long press first on a touch
     * screen), or hold Shift and use the arrow keys (Up and Down by `step`,
     * Left and Right by a day). Called once a move ends, when the pointer or
     * Shift is let go, with the item and its new day and start; a preview
     * shows it until then. The app moves the item, so nothing changes until
     * it does.
     */
    onmove?: (item: T, to: { date: string; start: string }) => void;
    /**
     * Makes timed items resizable: drag a block's bottom edge, or hold Alt
     * and Shift and press Up or Down. Called once, when the pointer or the
     * keys are let go, with the item and its new length in minutes.
     */
    onresize?: (item: T, minutes: number) => void;
    /**
     * Makes the grid a drop target for things dragged with the browser's own
     * drag and drop (`draggable="true"` and `dataTransfer` in `ondragstart`).
     * Called with the slot dropped on (a day and a start, or a day alone in
     * the all-day lane) and the drop event, to read its `dataTransfer`.
     */
    ondropslot?: (slot: TimeGridSlot, event: DragEvent) => void;
    /**
     * Whether what is being dragged can drop here; its data can't be read
     * until the drop, but `dataTransfer.types` can. Default: anything.
     */
    canDrop?: (event: DragEvent) => boolean;
    /** Minutes that moving, resizing and drops snap to. Default 15. */
    step?: number;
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
    onmove,
    onresize,
    ondropslot,
    canDrop,
    step = 15,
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
      {
        allDay: "All day",
        today: (date) => `Today, ${date}`,
        help: "Hold Shift and use the arrow keys to move it, then let go. Alt, Shift, Up and Down change its length.",
        moved: (when) => `Moved to ${when}`,
        resized: (end) => `Now ends at ${end}`,
      },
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

  const uid = $props.id();
  let said = $state("");
  const snap = (minutes: number) => Math.round(minutes / step) * step;
  const timeText = (minutes: number) =>
    dateTimeFormat(lang, {
      hour: "numeric",
      minute: "2-digit",
      ...clock,
    }).format(new Date(2000, 0, 1, 0, minutes));
  const whenText = (date: string, minutes: number) =>
    `${fromISODate(date)!.toLocaleDateString(lang, {
      weekday: "short",
      month: "short",
      day: "numeric",
    })}, ${timeText(minutes)}`;

  /** The day column under a point, and the minute of the day at its height. */
  function slotAt(x: number, y: number) {
    if (!body) return undefined;
    const box = body.getBoundingClientRect();
    const minute = first + ((y - box.top) / box.height) * (last - first);
    const columns = body.querySelectorAll<HTMLElement>(
      ".mica-time-grid-column",
    );
    let date: string | undefined;
    for (const column of columns) {
      const r = column.getBoundingClientRect();
      if (x >= r.left && x < r.right) date = column.dataset.date;
    }
    // Past either side, the nearest day.
    if (!date && columns.length) {
      const firstBox = columns[0]!.getBoundingClientRect();
      date = (x < firstBox.left ? columns[0] : columns[columns.length - 1])!
        .dataset.date;
    }
    return date ? { date, minute } : undefined;
  }

  /** A move or resize under way by pointer, drawn as a ghost until release. */
  type Drag = {
    key: string;
    item: T;
    mode: "move" | "resize";
    date: string;
    start: number;
    minutes: number;
    from: { date: string; start: number; minutes: number };
    /** Minutes between the item's start and the point it was grabbed at. */
    grab: number;
    x: number;
    y: number;
    live: boolean;
    /** Moved from the keyboard: ends when Shift (or Alt) is let go. */
    keys?: boolean;
  };
  let drag = $state<Drag | null>(null);
  /** True between the end of a real drag and the click that follows it. */
  let dragged = false;
  let hold: ReturnType<typeof setTimeout> | undefined;

  function press(event: PointerEvent, p: Placed, mode: "move" | "resize") {
    if (event.button !== 0 || (mode === "move" ? !onmove : !onresize)) return;
    const start = toMinutes(p.slot.start!);
    const at = slotAt(event.clientX, event.clientY);
    if (!at) return;
    if (mode === "resize") event.stopPropagation();
    const minutes = Math.max(p.slot.minutes ?? 30, step);
    drag = {
      key: p.key,
      item: p.item,
      mode,
      date: p.slot.date,
      start,
      minutes,
      from: { date: p.slot.date, start, minutes },
      grab: at.minute - start,
      x: event.clientX,
      y: event.clientY,
      live: false,
    };
    // On touch a hold starts the drag, so a swipe still scrolls.
    if (event.pointerType === "touch")
      hold = setTimeout(() => {
        if (drag) drag.live = true;
      }, 350);
    window.addEventListener("pointermove", follow);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", escape, true);
    window.addEventListener("touchmove", still, { passive: false });
  }

  function follow(event: PointerEvent) {
    if (!drag) return;
    if (!drag.live) {
      const far = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
      if (event.pointerType === "touch") {
        if (far > 8) cancel();
        return;
      }
      if (far < 4) return;
      drag.live = true;
    }
    // Near the top or bottom edge, scroll the grid along.
    if (ref) {
      const box = ref.getBoundingClientRect();
      if (event.clientY > box.bottom - 24) ref.scrollTop += 12;
      else if (event.clientY < box.top + 24) ref.scrollTop -= 12;
    }
    const at = slotAt(event.clientX, event.clientY);
    if (!at) return;
    if (drag.mode === "move") {
      drag.date = at.date;
      drag.start = Math.max(
        first,
        Math.min(snap(at.minute - drag.grab), last - drag.minutes),
      );
    } else {
      const end = Math.min(snap(at.minute), last);
      drag.minutes = Math.max(step, end - drag.start);
    }
  }

  function stop() {
    clearTimeout(hold);
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("keydown", escape, true);
    window.removeEventListener("keyup", letGo, true);
    window.removeEventListener("touchmove", still);
    const was = drag;
    drag = null;
    return was;
  }

  function cancel() {
    if (stop()?.live) holdClick();
  }

  function release() {
    const d = stop();
    if (!d?.live) return;
    if (d.keys) refocus(d.key);
    else holdClick();
    if (d.mode === "move") {
      if (d.date !== d.from.date || d.start !== d.from.start)
        onmove?.(d.item, { date: d.date, start: fromMinutes(d.start) });
    } else if (d.minutes !== d.from.minutes) {
      onresize?.(d.item, d.minutes);
    }
  }

  /** Letting go of Shift or Alt ends a move or resize from the keyboard. */
  function letGo(event: KeyboardEvent) {
    if (event.key === "Shift" || event.key === "Alt") release();
  }

  /** The click that ends a drag doesn't open the item. */
  function holdClick() {
    dragged = true;
    setTimeout(() => (dragged = false));
  }

  function escape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !drag) return;
    event.preventDefault();
    event.stopPropagation();
    cancel();
  }

  /** While a touch drag is live, the page doesn't scroll under it. */
  function still(event: TouchEvent) {
    if (drag?.live) event.preventDefault();
  }

  function refocus(key: string) {
    requestAnimationFrame(() =>
      ref
        ?.querySelector<HTMLElement>(`[data-item="${CSS.escape(key)}"]`)
        ?.focus(),
    );
  }

  /**
   * Shift and arrows move; Alt, Shift and Up or Down resize. Each press moves
   * a preview, and letting go of the keys (or leaving the item) ends it with
   * one call to onmove or onresize, so a move is one change for the app.
   */
  function nudge(event: KeyboardEvent, p: Placed) {
    if (!event.shiftKey || event.metaKey || event.ctrlKey) return false;
    const mode = event.altKey ? "resize" : "move";
    const vertical = { ArrowUp: -step, ArrowDown: step }[event.key];
    const days =
      mode === "move" ? { ArrowLeft: -1, ArrowRight: 1 }[event.key] : undefined;
    if (mode === "resize" ? !onresize : !onmove) return false;
    if (vertical === undefined && days === undefined) return false;
    // Another item or the other kind of change: end the one under way first.
    if (drag && (!drag.keys || drag.key !== p.key || drag.mode !== mode))
      release();
    if (!drag) {
      const start = toMinutes(p.slot.start!);
      const minutes = Math.max(p.slot.minutes ?? 30, step);
      drag = {
        key: p.key,
        item: p.item,
        mode,
        date: p.slot.date,
        start,
        minutes,
        from: { date: p.slot.date, start, minutes },
        grab: 0,
        x: 0,
        y: 0,
        live: true,
        keys: true,
      };
      window.addEventListener("keyup", letGo, true);
      window.addEventListener("keydown", escape, true);
    }
    if (mode === "resize") {
      drag.minutes = Math.max(
        step,
        Math.min(drag.minutes + vertical!, last - drag.start),
      );
      said = words.resized(timeText(drag.start + drag.minutes));
    } else {
      if (days) drag.date = addDays(drag.date, days);
      if (vertical)
        drag.start = Math.max(
          first,
          Math.min(drag.start + vertical, last - drag.minutes),
        );
      said = words.moved(whenText(drag.date, drag.start));
    }
    return true;
  }

  /** A drag from outside over a day: where it would land. */
  let dropAt = $state<TimeGridSlot | null>(null);

  function dragOver(event: DragEvent, date: string, allDay: boolean) {
    if (!ondropslot || !(canDrop?.(event) ?? true)) return;
    event.preventDefault();
    if (allDay) {
      dropAt = { date };
      return;
    }
    const at = slotAt(event.clientX, event.clientY);
    if (!at) return;
    const start = Math.max(first, Math.min(snap(at.minute), last - step));
    dropAt = { date, start: fromMinutes(start), minutes: 30 };
  }

  function dragLeave(event: DragEvent) {
    const to = event.relatedTarget as Node | null;
    if (to && (event.currentTarget as Node).contains(to)) return;
    dropAt = null;
  }

  function drop(event: DragEvent) {
    if (!dropAt) return;
    event.preventDefault();
    const { date, start } = dropAt;
    dropAt = null;
    ondropslot?.(start ? { date, start } : { date }, event);
  }

  function dayName(date: string) {
    const d = fromISODate(date)!;
    const text = d.toLocaleDateString(lang, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    return date === today ? words.today(text) : text;
  }

  function keydown(event: KeyboardEvent, item: T, p?: Placed) {
    if (p && nudge(event, p)) {
      event.preventDefault();
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onopen?.(item);
  }

  const movable = $derived(!!(onmove || onresize));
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
  p?: Placed,
)}
  {#snippet inside()}
    {@render drawn(item, state)}
    {#if p && onresize}
      <span
        class="mica-time-grid-resize"
        aria-hidden="true"
        onpointerdown={(event) => press(event, p, "resize")}
      ></span>
    {/if}
  {/snippet}
  {#if onopen || (p && movable)}
    <div
      class="mica-time-grid-item"
      class:dragging={drag?.live && drag.key === key}
      class:movable={!!p && !!onmove}
      role="button"
      tabindex="0"
      aria-describedby={p && movable ? `${uid}-help` : undefined}
      data-item={key}
      {style}
      onclick={() => {
        if (!dragged) onopen?.(item);
      }}
      onkeydown={(event) => keydown(event, item, p)}
      onfocusout={() => {
        if (drag?.keys && drag.key === key) release();
      }}
      onpointerdown={p && onmove
        ? (event) => press(event, p, "move")
        : undefined}
    >
      {@render inside()}
    </div>
  {:else}
    <div class="mica-time-grid-item" data-item={key} {style}>
      {@render inside()}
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
    {#if hasAllDay || ondropslot}
      <span class="mica-time-grid-all-day-label">{words.allDay}</span>
      {#each dates as date (date)}
        <div
          class="mica-time-grid-all-day"
          role="group"
          aria-label="{words.allDay}, {dayName(date)}"
          class:drop-over={dropAt?.date === date && !dropAt.start}
          data-date={date}
          ondragenter={(event) => dragOver(event, date, true)}
          ondragover={(event) => dragOver(event, date, true)}
          ondragleave={dragLeave}
          ondrop={drop}
        >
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
        role="group"
        aria-label={dayName(date)}
        data-date={date}
        ondragenter={(event) => dragOver(event, date, false)}
        ondragover={(event) => dragOver(event, date, false)}
        ondragleave={dragLeave}
        ondrop={drop}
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
            p,
          )}
        {/each}
        {#if drag?.live && drag.date === date}
          {@const top = (drag.start - first) / 60}
          {@const length = drag.minutes / 60}
          <div
            class="mica-time-grid-item mica-time-grid-ghost"
            aria-hidden="true"
            style="--top: {top}; --length: {length}; --column: 0; --columns: 1"
          >
            {@render drawn(drag.item, {
              slot: {
                date,
                start: fromMinutes(drag.start),
                minutes: drag.minutes,
              },
              selected: true,
              short: drag.minutes < 40,
              allDay: false,
            })}
          </div>
        {/if}
        {#if dropAt?.date === date && dropAt.start}
          <span
            class="mica-time-grid-drop"
            aria-hidden="true"
            style="--top: {(toMinutes(dropAt.start) - first) /
              60}; --length: 0.5"
          ></span>
        {/if}
        {#if nowAt !== undefined && current && date === toISODate(current)}
          <span class="mica-time-grid-now" style:--at={nowAt} aria-hidden="true"
          ></span>
        {/if}
      </div>
    {/each}
  </div>
  {#if movable}
    <p id="{uid}-help" class="mica-visually-hidden">{words.help}</p>
    <p class="mica-visually-hidden" aria-live="polite">{said}</p>
  {/if}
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
      color: var(--mica-on-surface);
    }
    .mica-time-grid-head {
      position: sticky;
      top: 0;
      z-index: 2;
      display: grid;
      grid-template-columns: var(--columns-template);
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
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
    }
    /* Day headers as Google Calendar's: the weekday in label-medium, the
       date in title-medium, and today in primary. */
    .mica-time-grid-weekday {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
    }
    .mica-time-grid-date {
      color: var(--mica-on-surface);
      font: var(--mica-type-title-medium);
      letter-spacing: var(--mica-tracking-title-medium);
      font-variant-numeric: tabular-nums;
    }
    .mica-time-grid-day.today .mica-time-grid-weekday,
    .mica-time-grid-day.today .mica-time-grid-date {
      color: var(--mica-primary);
    }
    .mica-time-grid-all-day-label {
      align-self: start;
      padding: 6px var(--mica-space-2) 0 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      text-align: right;
      white-space: nowrap;
    }
    .mica-time-grid-all-day {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      max-height: calc(var(--hour) * 1.5);
      padding: 2px;
      overflow-y: auto;
      border-left: var(--mica-line-width) solid var(--mica-outline-variant);
    }
    .mica-time-grid-all-day > .mica-time-grid-item {
      flex: none;
      height: var(--mica-space-6);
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
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      transform: translateY(-50%);
    }
    .mica-time-grid-column {
      position: relative;
      min-width: 0;
      border-left: var(--mica-line-width) solid var(--mica-outline-variant);
      background-image: linear-gradient(
        to bottom,
        var(--mica-outline-variant) var(--mica-line-width),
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
      border-radius: var(--mica-shape-small);
      outline: none;
    }
    .mica-time-grid-item[role="button"] {
      cursor: pointer;
    }
    .mica-time-grid-item.movable {
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .mica-time-grid-item.dragging {
      opacity: 0.4;
    }
    .mica-time-grid-ghost {
      z-index: 3;
      border-radius: var(--mica-shape-small);
      box-shadow: var(--mica-elevation-3);
      pointer-events: none;
    }
    .mica-time-grid-resize {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      height: 6px;
      cursor: ns-resize;
      touch-action: none;
    }
    .mica-time-grid-drop {
      position: absolute;
      top: calc(var(--hour) * var(--top));
      right: 2px;
      left: 2px;
      height: calc(var(--hour) * var(--length));
      border: var(--mica-line-width-strong) dashed var(--mica-primary);
      border-radius: var(--mica-shape-small);
      background: var(--mica-secondary-container);
      pointer-events: none;
    }
    .mica-time-grid-all-day.drop-over {
      background: var(--mica-secondary-container);
      box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-primary);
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
