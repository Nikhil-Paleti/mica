<script lang="ts">
  import "../utils/field-box.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { Time } from "@internationalized/date";
  import { TimeField } from "bits-ui";
  import { addMinutes, splitTime } from "../utils/dates";
  import Field from "../inputs/Field.svelte";
  import Icon from "../icons/Icon.svelte";
  import { dateTimeFormat } from "../utils/locale";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > {
    /** "HH:MM", 24-hour, or undefined. Bindable. A malformed value shows as empty. */
    value?: string;
    /** What the time is ("Start"). Names the field; shown above with `showLabel`. */
    label: string;
    /**
     * Show the label above the field, styled like a TextField's. Hidden by
     * default for now (it still names the field for screen readers). The
     * plan for a later release: the label shows by default, like every text-like field,
     * and `hideLabel` is the way to hide it, so `showLabel` goes.
     */
    showLabel?: boolean;
    /**
     * Hide the label visually; it still names the field. Wins over
     * `showLabel`, so `hideLabel={false}` shows it too. Pass it now where the
     * label should stay hidden once labels show by default.
     */
    hideLabel?: boolean;
    /**
     * 12 shows 9:30 PM, 24 shows 21:30. Default: the clock `locale` uses,
     * or 12 with no locale.
     */
    hourCycle?: 12 | 24;
    /** Language for the parts of the time and AM/PM ("de"). Default English. */
    locale?: string;
    /** Minutes the arrow keys move the minutes by. */
    step?: number;
    disabled?: boolean;
    required?: boolean;
    /** Submitted with a form under `name`, as "HH:MM:SS". */
    name?: string;
    size?: "sm" | "md" | "lg";
    /**
     * Reads as plain text, in the size and weight of the text around it, until
     * the pointer or the focus is on it: a value in a row of details. Its icon
     * goes.
     */
    quiet?: boolean;
    onchange?: (value: string | undefined) => void;
    /** Goes on the field's group, e.g. for a `Field` label. */
    id?: string;
    /** The field's group of segments, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    value = $bindable(),
    label,
    showLabel = false,
    hideLabel,
    hourCycle,
    locale,
    step = 15,
    disabled = false,
    required,
    name,
    size = "md",
    quiet = false,
    onchange,
    id,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  /** The clock a locale writes times with: 24 for "de", 12 for "en-US". */
  const localeCycle = (locale: string): 12 | 24 => {
    const cycle = dateTimeFormat(locale, { hour: "numeric" }).resolvedOptions()
      .hourCycle;
    return cycle === "h11" || cycle === "h12" ? 12 : 24;
  };
  const cycle = $derived(hourCycle ?? (locale ? localeCycle(locale) : 12));

  /** `hideLabel` is the newer prop, so it decides when both are given. */
  const labelShown = $derived(hideLabel === undefined ? showLabel : !hideLabel);

  const pad = (n: number) => String(n).padStart(2, "0");
  /**
   * "HH:MM" (or "HH:MM:SS") as a Time. Anything else, e.g. "", "9am" or
   * "25:00", reads as no time, so a bad value never breaks the field.
   */
  const toTime = (hhmm: string | undefined) => {
    const parts = splitTime(hhmm);
    return parts ? new Time(...parts) : undefined;
  };
  const time = $derived(toTime(value));

  function set(next: string | undefined) {
    if (next === value) return;
    value = next;
    onchange?.(next);
  }

  /**
   * Bits UI pads a 12-hour hour to two digits ("09"); lists and labels write
   * "9:15 AM", so the field does too. A 24-hour clock keeps "09:15".
   */
  const segmentText = (part: string, text: string) =>
    part === "hour" && cycle === 12 ? text.replace(/^0(?=\d)/, "") : text;

  /** No digit typed in the hour or minutes yet: the field reads as empty. */
  const isEmpty = (segments: { part: string; value: string }[]) =>
    segments.every(
      (s) =>
        (s.part !== "hour" && s.part !== "minute") || !/\p{Nd}/u.test(s.value),
    );

  /** Arrows on the minutes move by `step`; other keys are Bits UI's. */
  function onSegmentKey(
    event: KeyboardEvent,
    part: string,
    handler: ((e: KeyboardEvent) => void) | undefined,
  ) {
    // Keys typed into the field belong to it, not to app shortcuts.
    if (
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      event.key !== "Tab"
    )
      event.stopPropagation();
    if (
      part === "minute" &&
      step > 1 &&
      (event.key === "ArrowUp" || event.key === "ArrowDown")
    ) {
      event.preventDefault();
      const from = time ? `${pad(time.hour)}:${pad(time.minute)}` : "09:00";
      set(addMinutes(from, event.key === "ArrowUp" ? step : -step));
      return;
    }
    handler?.(event);
  }

  /** A press beside the time, such as on the clock, focuses the hour. */
  function onBoxPress(event: MouseEvent) {
    const beside = !(event.target as Element).closest(
      ".mica-time-field-segments",
    );
    if (disabled || event.button !== 0 || !beside) return;
    // A part that has the focus keeps it.
    event.preventDefault();
    if (!ref?.contains(document.activeElement))
      ref?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus();
  }
</script>

{#snippet control()}
  <TimeField.Root
    value={time}
    onValueChange={(next) =>
      set(next ? `${pad(next.hour)}:${pad(next.minute)}` : undefined)}
    hourCycle={cycle}
    locale={locale ?? "en"}
    granularity="minute"
    {disabled}
    {required}
  >
    <TimeField.Input {name} {...rest} bind:ref>
      {#snippet child({ props, segments })}
        <div
          {...props}
          {id}
          aria-label={label}
          data-empty={isEmpty(segments) ? "" : undefined}
          class={["mica-time-field mica-field-box", size, { quiet }, className]}
          onmousedown={(event) => {
            rest.onmousedown?.(event);
            onBoxPress(event);
          }}
        >
          {#if !quiet}
            <span class="mica-field-lead"><Icon name="clock" /></span>
          {/if}
          <span class="mica-time-field-segments">
            {#each segments as { part, value: text }, index (index)}
              <TimeField.Segment {part}>
                {#snippet child({ props })}
                  <span
                    {...props}
                    class="mica-time-field-segment {part}"
                    onkeydown={(event) =>
                      onSegmentKey(
                        event,
                        part,
                        props.onkeydown as
                          ((e: KeyboardEvent) => void) | undefined,
                      )}
                  >
                    {segmentText(part, text)}
                  </span>
                {/snippet}
              </TimeField.Segment>
            {/each}
          </span>
        </div>
      {/snippet}
    </TimeField.Input>
  </TimeField.Root>
{/snippet}

{#if labelShown}
  <Field {label} mode="text" class="mica-time-field-label">
    {#snippet children()}{@render control()}{/snippet}
  </Field>
{:else}
  {@render control()}
{/if}

<style>
  @layer mica {
    /* Material 3's outlined text field (utils/field-box.css), 56 high (40 at
       sm), with a 24px leading icon. */
    .mica-time-field {
      width: 160px;
      height: var(--mica-field-height);
    }
    .sm {
      width: 128px;
      height: var(--mica-control-md);
    }
    .mica-time-field[data-disabled] {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .mica-time-field-segments {
      margin-left: -2px;
      margin-top: var(--field-lift, 0px);
      display: flex;
      flex: 1;
      align-items: center;
      min-width: 0;
      font-variant-numeric: tabular-nums;
    }
    .mica-time-field-segment {
      padding: 0 2px;
      border-radius: var(--mica-shape-extra-small);
      outline: none;
      caret-color: transparent;
    }
    .mica-time-field-segment[data-segment="literal"] {
      padding: 0;
      color: var(--mica-on-surface-variant);
    }
    .mica-time-field-segment[data-segment="dayPeriod"] {
      margin-left: 2px;
    }
    /*
     * An empty field reads "--:--": the AM/PM it would default to shows once
     * someone is in the field, so it can still be set from the keyboard.
     */
    .mica-time-field[data-empty]:not(:focus-within)
      .mica-time-field-segment[data-segment="dayPeriod"] {
      display: none;
    }
    .mica-time-field-segment[aria-valuetext="Empty"],
    .mica-time-field-segment[data-placeholder] {
      color: var(--mica-on-surface-variant);
    }
    .mica-time-field-segment:focus {
      background: var(--mica-primary-container);
      color: var(--mica-on-primary-container);
    }
    /* iOS zooms the page into fields with text under 16px. */
    @media (pointer: coarse) {
      .mica-time-field-segments {
        font-size: max(var(--mica-font-size-touch), 1em);
      }
    }
  }
</style>
