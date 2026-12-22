<!--
  A span of time on a calendar: a task, an event or tracked time, as a block
  with its title and times. TimeGrid draws its items with it; it also works
  alone, in an agenda or a popover. It fills the height it is given, and
  inside a size container under 38px tall it goes to one line by itself, as
  `short` does: the title, then the start time in smaller type, the title
  giving way to keep the time. Inside a container under 100px wide, such as
  two blocks side by side in a week, a block with room for two lines writes
  the start alone under the title, and a one-line block keeps only its
  title; screen readers still read the whole range. A range with AM or PM
  needs more room, so it gives way to its start under 156px (184 with an icon). A `time` of its own
  stays beside the title only when both fit whole, and under 88px wide
  steps aside for the title. A `running` block, such as a timer still
  going, writes its start to now in place of the start. The title stays on one line and ends in an
  ellipsis when it doesn't fit; hovering shows it whole.
-->
<script lang="ts" module>
  /** The words a CalendarBlock says of its own. Pass any of them in `labels`. */
  export interface CalendarBlockLabels {
    /** A running block's time, given its start: ("8:07 PM") => "8:07 PM – now". */
    running: (start: string) => string;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import { splitTime } from "../utils/dates";
  import { dateTimeFormat, withLabels } from "../utils/locale";
  import "../utils/visually-hidden.css";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color" | "title"
  > & {
    title: string;
    /** Start, "HH:MM" 24-hour. Written under the title in the field's clock. */
    start?: string;
    /** End, "HH:MM". With `start`, written as a range: "9:00 – 10:30 AM". */
    end?: string;
    /**
     * Still going, like a running timer: written from the start to now
     * ("8:07 PM – now"), and `end` is left out. On one line the title gives
     * way to keep it, as for a start.
     */
    running?: boolean;
    /** Replaces the written times, e.g. "All day" or "1h 20m tracked". */
    time?: string;
    /** A label hue, a state (ok, warn, danger, info) or any CSS color: a soft fill and a bar down the left edge. Default gray, with no bar. */
    color?: string;
    /** filled (default): a soft fill. outline: a dashed edge and no fill, for time that isn't a plan, such as tracked or tentative time. */
    variant?: "filled" | "outline";
    /** One line, for a short block: the title, then the start time in smaller type. */
    short?: boolean;
    /** Writes the time in the danger color, for something late. */
    overdue?: boolean;
    /** Marks the block as the open or picked one. */
    selected?: boolean;
    /** 12 writes 9:30 PM, 24 writes 21:30. Default: the clock `locale` uses, or 12 with no locale. */
    hourCycle?: 12 | 24;
    /** Language for the times ("de"). Default English. */
    locale?: string;
    /** Its own words, for another language; `running`: (start) => `${start} – now`. */
    labels?: Partial<CalendarBlockLabels>;
    /** Before the title, e.g. a StatusIcon or a Checkbox. */
    icon?: Snippet;
    /** More under the title and time, e.g. a place or labels. */
    children?: Snippet;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    title,
    start,
    end,
    running = false,
    time,
    color,
    variant = "filled",
    short = false,
    overdue = false,
    selected = false,
    hourCycle,
    locale,
    labels,
    icon,
    children,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const shades = $derived(color ? colorShades(color) : undefined);

  const at = (hhmm: string | undefined) => {
    const parts = splitTime(hhmm);
    return parts ? new Date(2000, 0, 1, ...parts) : undefined;
  };

  const words = $derived(
    withLabels<CalendarBlockLabels>(
      { running: (from) => `${from} – now` },
      labels,
    ),
  );

  const format = $derived(
    dateTimeFormat(locale ?? "en", {
      hour: "numeric",
      minute: "2-digit",
      ...(hourCycle && { hourCycle: hourCycle === 12 ? "h12" : "h23" }),
    }),
  );

  /** "9:00 – 10:30 AM", "9:00 AM", "09:00 – 10:30" or "9:00 AM – now", in the locale's way. */
  const written = $derived.by(() => {
    if (time !== undefined) return time;
    const from = at(start);
    if (!from) return "";
    if (running) return words.running(format.format(from));
    const to = at(end);
    return to && to > from ? format.formatRange(from, to) : format.format(from);
  });

  /** The start alone, or to now when running, for the one-line layout. */
  const startText = $derived.by(() => {
    if (time !== undefined) return "";
    const from = at(start);
    if (!from) return "";
    return running ? written : format.format(from);
  });
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-calendar-block", variant, className]}
  class:short
  class:selected
  class:bar={!!shades}
  class:timed={!!startText}
  class:long={written.length > 13}
  style:--hue={shades?.fill}
  style:--hue-soft={shades?.soft}
>
  {#if icon}
    <span class="mica-calendar-block-icon">{@render icon()}</span>
  {/if}
  <span class="mica-calendar-block-text">
    <span class="mica-calendar-block-title" {title}>{title}</span>
    {#if written}
      <span
        class="mica-calendar-block-time"
        class:overdue
        aria-hidden={startText ? "true" : undefined}
      >
        {written}
      </span>
    {/if}
    {#if startText}
      <span class="mica-calendar-block-start" class:overdue aria-hidden="true">
        {startText}
      </span>
      <span class="mica-visually-hidden">{written}</span>
    {/if}
    {#if children}{@render children()}{/if}
  </span>
</div>

<style>
  @layer mica {
    /* A calm event, as Google Calendar draws one: its label's container
       color, a small corner, the title in label-medium and the time in
       body-small on-surface-variant. */
    .mica-calendar-block {
      --hue-soft: var(--mica-surface-container-highest);
      display: flex;
      gap: 6px;
      box-sizing: border-box;
      height: 100%;
      min-height: 0;
      padding: var(--mica-space-1) var(--mica-space-2);
      overflow: hidden;
      border-radius: var(--mica-shape-small);
      background: var(--hue-soft);
      color: var(--mica-on-surface);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
    }
    .bar {
      box-shadow: inset 3px 0 0 var(--hue);
      padding-left: calc(var(--mica-space-2) + 3px);
    }
    .outline {
      background: none;
      box-shadow: none;
      outline: var(--mica-line-width) dashed var(--hue, var(--mica-outline));
      outline-offset: calc(-1 * var(--mica-line-width));
      color: var(--mica-on-surface-variant);
    }
    .selected {
      outline: var(--mica-line-width-strong) solid var(--mica-primary);
      outline-offset: calc(-1 * var(--mica-line-width-strong));
    }
    .short {
      padding-block: 2px;
    }
    .mica-calendar-block-icon {
      display: flex;
      flex: none;
      align-items: center;
      height: 16px;
    }
    .mica-calendar-block-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    /*
     * One line: the title comes first, and the time sits beside it only
     * when both fit whole. Otherwise the time wraps onto a hidden second
     * line, still read by screen readers, and the title gets the line.
     */
    .short .mica-calendar-block-text {
      flex-flow: row wrap;
      column-gap: 6px;
      align-items: baseline;
      height: 16px;
      overflow: hidden;
    }
    .mica-calendar-block-title,
    .mica-calendar-block-time,
    .mica-calendar-block-start {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-calendar-block-time,
    .mica-calendar-block-start {
      flex: none;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      font-variant-numeric: tabular-nums;
    }
    .mica-calendar-block-time.overdue,
    .mica-calendar-block-start.overdue {
      color: var(--mica-error);
    }
    /* The start alone shows only on one line, below. */
    .mica-calendar-block-start {
      display: none;
      font-size: var(--mica-font-size-2xs);
      letter-spacing: var(--mica-tracking-label-small);
    }
    /*
     * One line with a start time: the title gives way to the start, which
     * sits right after it in smaller type. Screen readers read the full
     * range from a hidden copy.
     */
    .short.timed .mica-calendar-block-text {
      flex-wrap: nowrap;
    }
    .short.timed .mica-calendar-block-start {
      display: inline;
    }
    .short.timed .mica-calendar-block-time {
      display: none;
    }
    /*
     * In a box too short for two lines, such as a short item in a TimeGrid
     * (a size container), the block lays out as short on its own.
     */
    @container (max-height: 38px) {
      .mica-calendar-block {
        padding-block: 2px;
      }
      .mica-calendar-block-text {
        flex-flow: row wrap;
        column-gap: 6px;
        align-items: baseline;
        height: 16px;
        overflow: hidden;
      }
      .timed .mica-calendar-block-text {
        flex-wrap: nowrap;
      }
      .timed .mica-calendar-block-start {
        display: inline;
      }
      .timed .mica-calendar-block-time {
        display: none;
      }
    }
    /*
     * A range with AM or PM ("10:00 AM – 12:30 PM") is longer than one on a
     * 24-hour clock: in a week's columns it gives way to its start sooner,
     * instead of being cut.
     */
    @container (min-width: 100.02px) and (max-width: 156px) {
      .long.timed .mica-calendar-block-time {
        display: none;
      }
      .long.timed .mica-calendar-block-start {
        display: block;
      }
    }
    /* Its icon takes 28px of that. */
    @container (min-width: 100.02px) and (max-width: 184px) {
      .long.timed:has(> .mica-calendar-block-icon) .mica-calendar-block-time {
        display: none;
      }
      .long.timed:has(> .mica-calendar-block-icon) .mica-calendar-block-start {
        display: block;
      }
    }
    /*
     * Narrow, such as two blocks side by side in a week: the range doesn't
     * fit, so the start alone goes under the title. On one line there is no
     * room to keep a few letters of the title beside it, so the title stays.
     */
    @container (max-width: 100px) {
      /* Narrow: no tracking, so a start like "10:00 AM" fits under the title. */
      .mica-calendar-block,
      .mica-calendar-block-time,
      .mica-calendar-block-start {
        letter-spacing: 0;
      }
      .timed .mica-calendar-block-time {
        display: none;
      }
      .timed .mica-calendar-block-start {
        display: block;
      }
      .short.timed .mica-calendar-block-start {
        display: none;
      }
    }
    /* No room for the start beside an icon: the icon steps aside. */
    @container (max-width: 108px) {
      .timed > .mica-calendar-block-icon {
        display: none;
      }
    }
    /* One line, or too narrow for the start to read: the title alone. */
    @container (max-width: 100px) and (max-height: 38px) {
      .timed .mica-calendar-block-start {
        display: none;
      }
    }
    @container (max-width: 56px) {
      .timed .mica-calendar-block-start {
        display: none;
      }
    }
    /* "10:00 AM" needs 68px, its padding and bar included. */
    @container (max-width: 68px) {
      .long.timed .mica-calendar-block-start {
        display: none;
      }
    }
    /* Too narrow for both: the time and icon step aside for the title. */
    @container (max-width: 88px) {
      .mica-calendar-block {
        padding-inline: var(--mica-space-1);
      }
      .bar {
        padding-left: calc(var(--mica-space-1) + 3px);
      }
      .mica-calendar-block-icon,
      .mica-calendar-block-time {
        display: none;
      }
    }
  }
</style>
