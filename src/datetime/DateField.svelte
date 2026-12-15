<script lang="ts" module>
  /** The words a DateField shows of its own. Pass any of them in `labels`. */
  export interface DateFieldLabels {
    today: string;
    tomorrow: string;
    nextWeek: string;
    /** Takes the date away. */
    clear: string;
    previousMonth: string;
    nextMonth: string;
  }
</script>

<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { withLabels } from "../utils/locale";
  import {
    CalendarDate,
    parseDate,
    type DateValue,
  } from "@internationalized/date";
  import { Calendar, Popover } from "bits-ui";
  import { tick } from "svelte";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";
  import Field from "../inputs/Field.svelte";
  import Icon from "../icons/Icon.svelte";
  import { keepKey, themeHere } from "../utils/floating";
  import { addDays, formatDate, fromISODate, toISODate } from "../utils/dates";

  interface Props extends Omit<
    HTMLButtonAttributes,
    "class" | "children" | "value" | "placeholder" | "onchange"
  > {
    /** "YYYY-MM-DD", or undefined for no date. Bindable. */
    value?: string;
    /** What the date is ("Due date"). Names the field; shown above with `showLabel`. */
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
    placeholder?: string;
    /** First day of the week: 0 Sunday (default), 1 Monday. */
    weekStart?: number;
    /** Shows Today, Tomorrow and Next week, and Clear when there's a value. */
    shortcuts?: boolean;
    /** Earliest and latest pickable days, "YYYY-MM-DD". */
    min?: string;
    max?: string;
    /** Marks dates before today in the trigger, e.g. an overdue due date. */
    warnPast?: boolean;
    /** Language for the dates, month names and weekdays ("de"). Default the browser's. */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `today`: "Today", `tomorrow`: "Tomorrow", `nextWeek`: "Next week",
     * `clear`: "Clear", `previousMonth`: "Previous month", `nextMonth`:
     * "Next month". The empty text is `placeholder`.
     */
    labels?: Partial<DateFieldLabels>;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    onchange?: (value: string | undefined) => void;
    id?: string;
    /** The trigger button, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
    class?: ClassValue;
    /**
     * Whether the calendar is open. Bindable: `bind:open` follows it, and
     * setting it opens or closes the calendar from the app.
     */
    open?: boolean;
    /** Called with the new state each time the calendar opens or closes. */
    onopenchange?: (open: boolean) => void;
  }

  let {
    open = $bindable(false),
    onopenchange,
    value = $bindable(),
    label,
    showLabel = false,
    hideLabel,
    placeholder = "No date",
    weekStart = 0,
    shortcuts = true,
    min,
    max,
    warnPast = false,
    locale,
    labels,
    disabled = false,
    size = "md",
    onchange,
    id,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const words = $derived(
    withLabels(
      {
        today: "Today",
        tomorrow: "Tomorrow",
        nextWeek: "Next week",
        clear: "Clear",
        previousMonth: "Previous month",
        nextMonth: "Next month",
      },
      labels,
    ),
  );

  /** `hideLabel` is the newer prop, so it decides when both are given. */
  const labelShown = $derived(hideLabel === undefined ? showLabel : !hideLabel);

  const uid = $props.id();
  const triggerId = $derived(id ?? `${uid}-trigger`);
  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();

  const today = $derived(toISODate(new Date()));
  const past = $derived(warnPast && !!value && value < today);

  const toDate = (iso: string | undefined): CalendarDate | undefined => {
    if (!iso || !fromISODate(iso)) return undefined;
    try {
      return parseDate(iso);
    } catch {
      return undefined;
    }
  };

  /** The month on show; opens on the chosen date, else today. */
  let shown: DateValue = $state(parseDate(toISODate(new Date())));

  $effect.pre(() => {
    if (open) {
      theme = themeHere();
      shown = toDate(value) ?? parseDate(today);
    }
  });

  function set(iso: string | undefined) {
    const date = toDate(iso);
    if (date && ((min && iso! < min) || (max && iso! > max))) return;
    value = iso;
    onchange?.(iso);
    open = false;
  }

  let layer: HTMLElement | null = $state(null);

  /** Focus starts on the chosen day, else today: the day Bits UI makes tabbable. */
  function focusDay(event: Event) {
    event.preventDefault();
    layer
      ?.querySelector<HTMLElement>(".mica-date-field-day[tabindex='0']")
      ?.focus();
  }

  /** "December 2026", naming a month's grid. */
  const monthName = (date: DateValue) =>
    new Date(date.year, date.month - 1, 1).toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    });

  /**
   * Keys pressed in the open calendar stay in it, so an app's single-key
   * shortcuts don't fire while someone moves through days. Escape too: the
   * calendar closes itself rather than leave it to Bits UI's listener on
   * document. Chords with Cmd, Ctrl or Alt still pass.
   */
  function onKey(event: KeyboardEvent) {
    // A month (a year with Shift) back or on, which Bits UI's calendar lacks.
    if (
      (event.key === "PageUp" || event.key === "PageDown") &&
      event.target instanceof HTMLElement &&
      event.target.matches(".mica-date-field-day")
    ) {
      event.preventDefault();
      const step =
        (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1);
      shown = shown.add({ months: step });
      const next = shown.toString();
      tick().then(() =>
        layer
          ?.querySelector<HTMLElement>(
            `.mica-date-field-day[data-value="${next}"]`,
          )
          ?.focus(),
      );
    }
    if (event.key === "Escape") {
      event.preventDefault();
      open = false;
    }
    keepKey(event);
  }
</script>

{#snippet button(props: Record<string, unknown>)}
  <button
    {...props}
    id={triggerId}
    type="button"
    class={["mica-date-field-trigger", size, className]}
    class:mica-date-field={!labelShown}
    class:empty={!value}
    class:past
    {disabled}
    aria-label={value ? `${label}: ${formatDate(value, locale)}` : label}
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
      <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
    <span class="mica-date-field-value">
      {value ? formatDate(value, locale) : placeholder}
    </span>
  </button>
{/snippet}

<Popover.Root bind:open>
  <Popover.Trigger {disabled} {...rest} bind:ref>
    {#snippet child({ props })}
      {#if labelShown}
        <Field {label} id={triggerId} class="mica-date-field">
          {#snippet children()}{@render button(props)}{/snippet}
        </Field>
      {:else}
        {@render button(props)}
      {/if}
    {/snippet}
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Content
      bind:ref={layer}
      align="start"
      sideOffset={6}
      collisionPadding={8}
      aria-label={label}
      onOpenAutoFocus={focusDay}
    >
      {#snippet child({ wrapperProps, props })}
        <div {...wrapperProps} class="mica-date-field-layer-wrap">
          <div
            {...props}
            class="mica-date-field-layer"
            data-theme={theme}
            onkeydown={(event) => {
              (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(
                event,
              );
              onKey(event);
            }}
          >
            {#if shortcuts}
              <div class="mica-date-field-shortcuts">
                <button type="button" onclick={() => set(today)}>
                  {words.today}
                </button>
                <button type="button" onclick={() => set(addDays(today, 1))}>
                  {words.tomorrow}
                </button>
                <button type="button" onclick={() => set(addDays(today, 7))}>
                  {words.nextWeek}
                </button>
                {#if value}
                  <button
                    type="button"
                    class="mica-date-field-clear"
                    onclick={() => set(undefined)}
                  >
                    {words.clear}
                  </button>
                {/if}
              </div>
            {/if}
            <Calendar.Root
              type="single"
              value={toDate(value)}
              onValueChange={(next) => set(next?.toString())}
              bind:placeholder={shown}
              weekStartsOn={weekStart as 0 | 1 | 2 | 3 | 4 | 5 | 6}
              minValue={toDate(min)}
              maxValue={toDate(max)}
              {locale}
              weekdayFormat="narrow"
              fixedWeeks
              initialFocus
              calendarLabel={label}
            >
              {#snippet children({ months, weekdays })}
                <Calendar.Header>
                  {#snippet child({ props })}
                    <div {...props} class="mica-date-field-month">
                      <Calendar.Heading>
                        {#snippet child({ props, headingValue })}
                          <span {...props} class="mica-date-field-title">
                            {headingValue}
                          </span>
                        {/snippet}
                      </Calendar.Heading>
                      <Calendar.PrevButton>
                        {#snippet child({ props })}
                          <button
                            {...props}
                            class="mica-date-field-nav"
                            aria-label={words.previousMonth}
                          >
                            <Icon name="chevron-left" size="sm" />
                          </button>
                        {/snippet}
                      </Calendar.PrevButton>
                      <Calendar.NextButton>
                        {#snippet child({ props })}
                          <button
                            {...props}
                            class="mica-date-field-nav"
                            aria-label={words.nextMonth}
                          >
                            <Icon name="chevron-right" size="sm" />
                          </button>
                        {/snippet}
                      </Calendar.NextButton>
                    </div>
                  {/snippet}
                </Calendar.Header>
                {#each months as month (month.value.toString())}
                  <Calendar.Grid>
                    {#snippet child({ props })}
                      <table
                        {...props}
                        class="mica-date-field-grid"
                        aria-label={monthName(month.value)}
                      >
                        <Calendar.GridHead>
                          <Calendar.GridRow>
                            {#snippet child({ props })}
                              <tr {...props} class="mica-date-field-row">
                                {#each weekdays as day, index (index)}
                                  <Calendar.HeadCell>
                                    {#snippet child({ props })}
                                      <th
                                        {...props}
                                        class="mica-date-field-dow"
                                      >
                                        {day}
                                      </th>
                                    {/snippet}
                                  </Calendar.HeadCell>
                                {/each}
                              </tr>
                            {/snippet}
                          </Calendar.GridRow>
                        </Calendar.GridHead>
                        <Calendar.GridBody>
                          {#each month.weeks as week, w (w)}
                            <Calendar.GridRow>
                              {#snippet child({ props })}
                                <tr {...props} class="mica-date-field-row">
                                  {#each week as date (date.toString())}
                                    <Calendar.Cell {date} month={month.value}>
                                      {#snippet child({ props })}
                                        <td
                                          {...props}
                                          class="mica-date-field-cell"
                                        >
                                          <Calendar.Day>
                                            {#snippet child({ props, day })}
                                              <button
                                                {...props}
                                                type="button"
                                                class="mica-date-field-day"
                                              >
                                                {day}
                                              </button>
                                            {/snippet}
                                          </Calendar.Day>
                                        </td>
                                      {/snippet}
                                    </Calendar.Cell>
                                  {/each}
                                </tr>
                              {/snippet}
                            </Calendar.GridRow>
                          {/each}
                        </Calendar.GridBody>
                      </table>
                    {/snippet}
                  </Calendar.Grid>
                {/each}
              {/snippet}
            </Calendar.Root>
          </div>
        </div>
      {/snippet}
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>

<style>
  @layer mica {
    .mica-date-field-trigger {
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-2);
      height: var(--mica-control-md);
      padding: 0 10px;
      border: var(--mica-line-width) solid var(--mica-line-strong);
      border-radius: var(--mica-radius-md);
      background: var(--mica-surface);
      color: var(--mica-text);
      font: inherit;
      font-size: var(--mica-font-size-md);
      font-family: var(--mica-font-sans);
      cursor: pointer;
    }
    .mica-date-field-trigger svg {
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
    .mica-date-field-trigger:hover:not(:disabled) {
      border-color: var(--mica-gray-7);
    }
    .mica-date-field-trigger[aria-expanded="true"] {
      border-color: var(--mica-accent);
      box-shadow: 0 0 0 3px var(--mica-accent-soft);
    }
    .mica-date-field-trigger:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-date-field-trigger:disabled {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .empty .mica-date-field-value {
      color: var(--mica-text-3);
    }
    .past,
    .past svg {
      color: var(--mica-danger-text);
    }
    .mica-date-field-value {
      white-space: nowrap;
    }

    .mica-date-field-layer-wrap {
      z-index: var(--mica-z-popover) !important;
    }
    .mica-date-field-layer {
      width: 308px;
      padding: var(--mica-space-3);
      border: var(--mica-line-width) solid var(--mica-glass-line);
      border-radius: var(--mica-radius-xl);
      background: var(--mica-glass);
      box-shadow: var(--mica-shadow-popover);
      color: var(--mica-text);
      font: var(--mica-type-small);
      transform-origin: var(--bits-popover-content-transform-origin);
      outline: none;
    }
    .mica-date-field-layer[data-state="open"] {
      animation: enter var(--mica-duration-base) var(--mica-ease);
    }
    .mica-date-field-layer[data-state="closed"] {
      animation: leave var(--mica-duration-fast) var(--mica-ease-in);
    }
    .mica-date-field-shortcuts {
      display: flex;
      flex-wrap: wrap;
      gap: var(--mica-space-1);
      padding-bottom: var(--mica-space-3);
      margin-bottom: var(--mica-space-2);
      border-bottom: var(--mica-line-width) solid var(--mica-line);
    }
    .mica-date-field-shortcuts button {
      height: 28px;
      padding: 0 var(--mica-space-2);
      border: 0;
      border-radius: var(--mica-radius-sm);
      background: var(--mica-muted);
      color: var(--mica-text);
      font: inherit;
      font-weight: var(--mica-weight-medium);
      cursor: pointer;
    }
    .mica-date-field-shortcuts button:hover {
      background: var(--mica-press);
    }
    .mica-date-field-shortcuts .mica-date-field-clear {
      margin-left: auto;
      background: none;
      color: var(--mica-text-2);
    }
    .mica-date-field-month {
      display: flex;
      align-items: center;
      gap: 2px;
      height: 36px;
      padding-left: 6px;
    }
    .mica-date-field-title {
      flex: 1;
      font: var(--mica-type-label);
    }
    .mica-date-field-nav {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: var(--mica-radius-md);
      background: none;
      color: var(--mica-text-2);
      cursor: pointer;
    }
    .mica-date-field-nav:hover {
      background: var(--mica-muted);
      color: var(--mica-text);
    }
    .mica-date-field-grid {
      width: 100%;
      border-collapse: collapse;
      user-select: none;
    }
    .mica-date-field-dow {
      height: 32px;
      padding: 0;
      color: var(--mica-text-3);
      font: var(--mica-type-caption);
      font-weight: var(--mica-weight-medium);
    }
    .mica-date-field-cell {
      padding: 1px;
      text-align: center;
    }
    .mica-date-field-day {
      position: relative;
      width: 36px;
      height: 36px;
      padding: 0;
      border: var(--mica-line-width) solid transparent;
      border-radius: var(--mica-radius-md);
      background: none;
      color: var(--mica-text);
      font: inherit;
      font-weight: var(--mica-weight-medium);
      font-variant-numeric: tabular-nums;
      cursor: pointer;
    }
    .mica-date-field-day:hover:not([data-disabled], [data-selected]) {
      border-color: var(--mica-text);
    }
    .mica-date-field-day[data-outside-month] {
      color: var(--mica-text-3);
    }
    /* Today: a small dot under the number. */
    .mica-date-field-day[data-today]::after {
      content: "";
      position: absolute;
      bottom: 5px;
      left: 50%;
      width: 4px;
      height: 4px;
      margin-left: -2px;
      border-radius: 50%;
      background: currentColor;
    }
    .mica-date-field-day[data-selected] {
      background: var(--mica-accent);
      color: var(--mica-on-accent);
    }
    .mica-date-field-day:focus-visible,
    .mica-date-field-nav:focus-visible,
    .mica-date-field-shortcuts button:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    .mica-date-field-day[data-disabled],
    .mica-date-field-day[data-unavailable] {
      color: var(--mica-text-disabled);
      cursor: not-allowed;
    }
    @keyframes enter {
      from {
        opacity: 0;
        transform: scale(var(--mica-enter-scale));
      }
    }
    @keyframes leave {
      to {
        opacity: 0;
        transform: scale(var(--mica-enter-scale));
      }
    }
  }
</style>
