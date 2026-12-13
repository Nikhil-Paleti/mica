<script lang="ts">
  import { Time } from "@internationalized/date";
  import { TimeField } from "bits-ui";
  import { addMinutes } from "../utils/dates";
  import Field from "../inputs/Field.svelte";
  import { dateTimeFormat } from "../utils/locale";

  interface Props {
    /** "HH:MM", 24-hour, or undefined. Bindable. A malformed value shows as empty. */
    value?: string;
    /** What the time is ("Start"). Names the field; shown above with `showLabel`. */
    label: string;
    /**
     * Show the label above the field, styled like a TextField's. Hidden by
     * default in 0.13 (it still names the field for screen readers). The
     * plan for 0.14: the label shows by default, like every text-like field,
     * and `hideLabel` is the way to hide it, so `showLabel` goes.
     */
    showLabel?: boolean;
    /**
     * Hide the label visually; it still names the field. Wins over
     * `showLabel`, so `hideLabel={false}` shows it too. Pass it now where the
     * label should stay hidden once 0.14 shows labels by default.
     */
    hideLabel?: boolean;
    /**
     * 12 shows 9:30 PM, 24 shows 21:30. Default: the clock `locale` uses,
     * or 12 with no locale.
     */
    hourCycle?: 12 | 24;
    /** @deprecated Use `hourCycle` (12 or 24); `hour12` goes in 0.14. */
    hour12?: boolean;
    /** Language for the parts of the time and AM/PM ("de"). Default English. */
    locale?: string;
    /** Minutes the arrow keys move the minutes by. */
    step?: number;
    disabled?: boolean;
    required?: boolean;
    /** Submitted with a form under `name`, as "HH:MM:SS". */
    name?: string;
    size?: "sm" | "md" | "lg";
    onchange?: (value: string | undefined) => void;
    /** Goes on the field's group, e.g. for a `Field` label. */
    id?: string;
    class?: string;
  }

  let {
    value = $bindable(),
    label,
    showLabel = false,
    hideLabel,
    hourCycle,
    hour12,
    locale,
    step = 15,
    disabled = false,
    required,
    name,
    size = "md",
    onchange,
    id,
    class: className = "",
  }: Props = $props();

  /** The clock a locale writes times with: 24 for "de", 12 for "en-US". */
  const localeCycle = (locale: string): 12 | 24 => {
    const cycle = dateTimeFormat(locale, { hour: "numeric" }).resolvedOptions()
      .hourCycle;
    return cycle === "h11" || cycle === "h12" ? 12 : 24;
  };
  /** `hourCycle` is the newer prop, so it decides when both are given. */
  const cycle = $derived(
    hourCycle ??
      (hour12 !== undefined
        ? hour12
          ? 12
          : 24
        : locale
          ? localeCycle(locale)
          : 12),
  );

  /** `hideLabel` is the newer prop, so it decides when both are given. */
  const labelShown = $derived(hideLabel === undefined ? showLabel : !hideLabel);

  const pad = (n: number) => String(n).padStart(2, "0");
  /**
   * "HH:MM" (or "HH:MM:SS") as a Time. Anything else, e.g. "", "9am" or
   * "25:00", reads as no time, so a bad value never breaks the field.
   */
  const toTime = (hhmm: string | undefined) => {
    const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(hhmm?.trim() ?? "");
    if (!match) return undefined;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h > 23 || m > 59) return undefined;
    return new Time(h, m);
  };
  const time = $derived(toTime(value));

  function set(next: string | undefined) {
    if (next === value) return;
    value = next;
    onchange?.(next);
  }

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
    <TimeField.Input {name}>
      {#snippet child({ props, segments })}
        <div
          {...props}
          {id}
          aria-label={label}
          class="mica-time-field time {size} {className}"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" />
          </svg>
          <span class="segments">
            {#each segments as { part, value: text }, index (index)}
              <TimeField.Segment {part}>
                {#snippet child({ props })}
                  <span
                    {...props}
                    class="segment {part}"
                    onkeydown={(event) =>
                      onSegmentKey(
                        event,
                        part,
                        props.onkeydown as
                          ((e: KeyboardEvent) => void) | undefined,
                      )}
                  >
                    {text}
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
  .time {
    display: inline-flex;
    align-items: center;
    gap: var(--mica-space-2);
    width: 116px;
    height: var(--mica-control-md);
    padding: 0 10px;
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    color: var(--mica-text);
    font-size: var(--mica-font-size-md);
  }
  .time svg {
    flex: none;
    color: var(--mica-text-3);
  }
  .sm {
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-sm);
    font-size: var(--mica-font-size-sm);
  }
  .lg {
    height: var(--mica-control-lg);
    padding: 0 var(--mica-space-3);
    border-radius: var(--mica-radius-lg);
    font-size: var(--mica-font-size-lg);
  }
  .time:hover {
    border-color: var(--mica-gray-7);
  }
  .time:focus-within {
    border-color: var(--mica-accent);
    box-shadow: 0 0 0 3px var(--mica-accent-soft);
  }
  .time[data-invalid] {
    border-color: var(--mica-danger-solid);
  }
  .time[data-disabled] {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .segments {
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;
    font-family: var(--mica-font-sans);
    font-variant-numeric: tabular-nums;
  }
  .segment {
    padding: 1px 2px;
    border-radius: var(--mica-radius-xs);
    outline: none;
    caret-color: transparent;
  }
  .segment[data-segment="literal"] {
    padding: 0;
    color: var(--mica-text-3);
  }
  .segment[data-segment="dayPeriod"] {
    margin-left: 2px;
  }
  .segment[aria-valuetext="Empty"],
  .segment[data-placeholder] {
    color: var(--mica-text-3);
  }
  .segment:focus {
    background: var(--mica-accent-soft);
    color: var(--mica-accent-text);
  }
  /* iOS zooms the page into fields with text under 16px. */
  @media (pointer: coarse) {
    .segments {
      font-size: max(var(--mica-font-size-touch), 1em);
    }
  }
</style>
