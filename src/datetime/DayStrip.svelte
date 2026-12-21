<script module lang="ts">
  /** One thing due on a day, drawn as a segment of the day's ring. */
  export interface DayMark {
    /** A label hue name or any CSS color, filled in when done. */
    color?: string;
    done: boolean;
  }

  /** The words a DayStrip shows and says of its own. Pass any of them in `labels`. */
  export interface DayStripLabels {
    /** Over today's number, in place of its weekday letter. */
    today: string;
    /** Today's name, from its date ("Mon, Dec 7"). */
    todayName: (date: string) => string;
    /** How much of a day's marks are done. */
    done: (done: number, total: number) => string;
    previousWeek: string;
    nextWeek: string;
  }
</script>

<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Button from "../inputs/Button.svelte";
  import { colorValue } from "../foundations/color";
  import { addDays, fromISODate, toISODate } from "../utils/dates";
  import Icon from "../icons/Icon.svelte";
  import { formatNumber, withLabels } from "../utils/locale";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > {
    /** Name of the strip, for screen readers ("Day"). */
    label: string;
    /** The chosen day, "YYYY-MM-DD". Bindable. Default: today. */
    value?: string;
    /** Today, "YYYY-MM-DD". Default: the real today. Pass it when rendering on the server, where the clock and time zone are the server's. */
    today?: string;
    /** Days after this can't be chosen, "YYYY-MM-DD". Default: today. Pass "" for no limit. */
    max?: string;
    /** The day weeks start on: 0 Sunday, 1 Monday, up to 6 Saturday. */
    weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** What is due each day, drawn as a ring of segments, each filled in its color when done. */
    marks?: (date: string) => DayMark[];
    /** Each day's name for screen readers. Default: "Mon, Dec 7, 2 of 3 done". */
    describe?: (date: string, marks: DayMark[]) => string;
    onchange?: (date: string) => void;
    /**
     * Makes the days drop targets for things dragged with the browser's own
     * drag and drop (an element with `draggable="true"` that sets
     * `dataTransfer` in `ondragstart`). Called with the day dropped on and
     * the drop event, to read its `dataTransfer`. Days that can't be chosen
     * take no drops. Dragging is pointer only, so offer another way to move
     * an item to a day too, such as a menu.
     */
    ondropday?: (date: string, event: DragEvent) => void;
    /**
     * Whether what is being dragged can drop here, from the drag event; its
     * data can't be read until the drop, but `dataTransfer.types` can.
     * Default: anything.
     */
    canDrop?: (event: DragEvent) => boolean;
    /** Language for month and weekday names and numbers ("de"). Default the browser's. */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `today`: "Today"; `todayName`: (date) => `Today, ${date}`; `done`:
     * (done, total) => `${done} of ${total} done`; `previousWeek`: "Previous
     * week"; `nextWeek`: "Next week".
     */
    labels?: Partial<DayStripLabels>;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    label,
    today = toISODate(new Date()),
    value = $bindable(),
    max,
    weekStart = 1,
    marks,
    describe,
    onchange,
    ondropday,
    canDrop,
    locale,
    labels,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<DayStripLabels>(
      {
        today: "Today",
        todayName: (date) => `Today, ${date}`,
        done: (done, total) =>
          `${formatNumber(done, locale)} of ${formatNumber(total, locale)} done`,
        previousWeek: "Previous week",
        nextWeek: "Next week",
      },
      labels,
    ),
  );

  const chosen = $derived(value ?? today);
  const limit = $derived(max === undefined ? today : max || undefined);

  const startOf = (date: string) =>
    addDays(date, -((fromISODate(date)!.getDay() - weekStart + 7) % 7));

  /** First day of the week shown; follows the chosen day until the arrows move it. */
  let shown = $state<string | undefined>();
  const first = $derived(shown ?? startOf(chosen));
  const days = $derived(Array.from({ length: 7 }, (_, i) => addDays(first, i)));
  const canNext = $derived(!limit || addDays(first, 7) <= limit);

  const title = $derived.by(() => {
    const a = fromISODate(first)!;
    const b = fromISODate(addDays(first, 6))!;
    const month = (d: Date) => d.toLocaleDateString(locale, { month: "long" });
    const year = b.getFullYear();
    return a.getMonth() === b.getMonth()
      ? `${month(b)} ${year}`
      : `${a.toLocaleDateString(locale, { month: "short" })} – ${b.toLocaleDateString(locale, { month: "short" })} ${year}`;
  });

  const allowed = (date: string) => !limit || date <= limit;

  function pick(date: string) {
    if (!allowed(date)) return;
    value = date;
    shown = undefined;
    onchange?.(date);
  }

  function name(date: string, list: DayMark[]) {
    if (describe) return describe(date, list);
    const when = fromISODate(date)!.toLocaleDateString(locale, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    const done = list.filter((m) => m.done).length;
    const parts = [date === today ? words.todayName(when) : when];
    if (list.length) parts.push(words.done(done, list.length));
    return parts.join(", ");
  }

  /** The day a drag is over, while it can drop there. */
  let dropOver = $state<string | undefined>();

  function dragOver(event: DragEvent, date: string) {
    if (!ondropday || !allowed(date) || !(canDrop?.(event) ?? true)) return;
    event.preventDefault();
    dropOver = date;
  }

  function dragLeave(event: DragEvent, date: string) {
    const to = event.relatedTarget as Node | null;
    if (to && (event.currentTarget as Node).contains(to)) return;
    if (dropOver === date) dropOver = undefined;
  }

  function drop(event: DragEvent, date: string) {
    if (dropOver !== date) return;
    event.preventDefault();
    dropOver = undefined;
    ondropday?.(date, event);
  }

  let strip = $state<HTMLElement>();
  /** The day that takes Tab: the chosen one if shown, else the week's first allowed day. */
  const focusable = $derived(
    days.includes(chosen) ? chosen : days.find(allowed),
  );

  function onkeydown(event: KeyboardEvent, date: string) {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    let next: string | undefined;
    if (event.key in step) next = addDays(date, step[event.key]!);
    else if (event.key === "Home") next = first;
    else if (event.key === "End") next = addDays(first, 6);
    else return;
    event.preventDefault();
    if (!allowed(next)) return;
    pick(next);
    queueMicrotask(() =>
      strip?.querySelector<HTMLElement>(`[data-date="${next}"]`)?.focus(),
    );
  }

  /** Ring segments as arcs on a 44px circle, with a small gap between them. */
  const R = 20;
  const C = 2 * Math.PI * R;
  function segments(list: DayMark[]) {
    const n = list.length;
    const gap = n > 1 ? 6 : 0;
    const len = C / n - gap;
    return list.map((mark, i) => ({
      mark,
      dash: `${Math.max(len, 0.5)} ${C}`,
      offset: -(i * (C / n) + gap / 2),
    }));
  }
</script>

<div {...rest} bind:this={ref} class={["mica-day-strip", className]}>
  <div class="mica-day-strip-head">
    <span class="mica-day-strip-title">{title}</span>
    <Button
      variant="ghost"
      size="sm"
      label={words.previousWeek}
      onclick={() => (shown = addDays(first, -7))}
    >
      {#snippet icon()}<Icon name="chevron-left" />{/snippet}
    </Button>
    <Button
      variant="ghost"
      size="sm"
      label={words.nextWeek}
      disabled={!canNext}
      onclick={() => (shown = addDays(first, 7))}
    >
      {#snippet icon()}<Icon name="chevron-right" />{/snippet}
    </Button>
  </div>
  <div
    class="mica-day-strip-days"
    role="radiogroup"
    aria-label={label}
    bind:this={strip}
  >
    {#each days as date (date)}
      {@const list = marks?.(date) ?? []}
      {@const d = fromISODate(date)!}
      <button
        type="button"
        role="radio"
        class="mica-day-strip-day"
        class:today={date === today}
        data-drop-over={dropOver === date ? "" : undefined}
        aria-checked={date === chosen}
        aria-label={name(date, list)}
        disabled={!allowed(date)}
        tabindex={date === focusable ? 0 : -1}
        data-date={date}
        onclick={() => pick(date)}
        onkeydown={(event) => onkeydown(event, date)}
        ondragenter={(event) => dragOver(event, date)}
        ondragover={(event) => dragOver(event, date)}
        ondragleave={(event) => dragLeave(event, date)}
        ondrop={(event) => drop(event, date)}
      >
        <span class="mica-day-strip-weekday" aria-hidden="true">
          {date === today
            ? words.today
            : d.toLocaleDateString(locale, { weekday: "narrow" })}
        </span>
        <span class="mica-day-strip-disc" aria-hidden="true">
          {#if list.length}
            <svg viewBox="0 0 44 44">
              {#each segments(list) as s, i (i)}
                <circle
                  cx="22"
                  cy="22"
                  r={R}
                  class:done={s.mark.done}
                  style:--mark={colorValue(s.mark.color)}
                  stroke-dasharray={s.dash}
                  stroke-dashoffset={s.offset}
                  transform="rotate(-90 22 22)"
                />
              {/each}
            </svg>
          {/if}
          <span class="mica-day-strip-number">{d.getDate()}</span>
        </span>
      </button>
    {/each}
  </div>
</div>

<style>
  @layer mica {
    /* Material 3's date picker cells in a week: a title-small month,
       body-small weekdays, and each day a 40px circle in body-large inside
       its ring of marks; today primary, the chosen day the primary fill. */
    .mica-day-strip {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-2);
      min-width: 0;
      color: var(--mica-on-surface);
    }
    .mica-day-strip-head {
      display: flex;
      align-items: center;
      gap: var(--mica-space-1);
    }
    .mica-day-strip-title {
      flex: 1;
      min-width: 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
    }
    .mica-day-strip-days {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 2px;
    }
    .mica-day-strip-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--mica-space-1);
      min-width: 0;
      padding: var(--mica-space-1) 0;
      border: 0;
      border-radius: var(--mica-shape-medium);
      background: none;
      color: var(--mica-on-surface);
      cursor: pointer;
      font: inherit;
    }
    .mica-day-strip-day:hover:not(:disabled, [aria-checked="true"])
      .mica-day-strip-number {
      background: var(--mica-hover);
    }
    .mica-day-strip-day:active:not(:disabled, [aria-checked="true"])
      .mica-day-strip-number {
      background: var(--mica-press);
    }
    .mica-day-strip-day[data-drop-over] .mica-day-strip-disc {
      background: var(--mica-secondary-container);
      box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-primary);
    }
    .mica-day-strip-day:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset));
    }
    .mica-day-strip-day:disabled {
      cursor: default;
      opacity: var(--mica-disabled-opacity);
    }
    .mica-day-strip-weekday {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
    .today .mica-day-strip-weekday {
      color: var(--mica-primary);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
    }
    /* The disc holds the ring of marks, with the 40px day inside it. */
    .mica-day-strip-disc {
      position: relative;
      display: grid;
      place-items: center;
      width: min(52px, 100%);
      aspect-ratio: 1;
      border-radius: var(--mica-shape-full);
    }
    .mica-day-strip-disc svg {
      position: absolute;
      inset: 0;
    }
    circle {
      fill: none;
      stroke: var(--mica-surface-container-highest);
      stroke-width: 3;
      stroke-linecap: round;
      transition: stroke var(--mica-duration-short3) var(--mica-easing-standard);
    }
    circle.done {
      stroke: var(--mark, var(--mica-primary));
    }
    .mica-day-strip-number {
      display: grid;
      place-items: center;
      width: 77%;
      aspect-ratio: 1;
      border-radius: var(--mica-shape-full);
      font: var(--mica-type-body-large);
      font-variant-numeric: tabular-nums;
      transition: background var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .today .mica-day-strip-number {
      box-shadow: inset 0 0 0 var(--mica-line-width) var(--mica-primary);
      color: var(--mica-primary);
    }
    .mica-day-strip-day[aria-checked="true"] .mica-day-strip-number {
      background: var(--mica-primary);
      box-shadow: none;
      color: var(--mica-on-primary);
    }
  }
</style>
