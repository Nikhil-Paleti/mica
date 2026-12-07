<script lang="ts">
  import Field from "./Field.svelte";
  import { containKeys, follow, onPressOutside, portal } from "./floating";
  import {
    addDays,
    addMonths,
    formatDate,
    fromISODate,
    monthGrid,
    toISODate,
  } from "./dates";

  interface Props {
    /** "YYYY-MM-DD", or undefined for no date. Bindable. */
    value?: string;
    /** What the date is ("Due date"). Names the field; shown above with `showLabel`. */
    label: string;
    /** Show the label above the field, styled like a TextField's. */
    showLabel?: boolean;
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
    locale?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    onchange?: (value: string | undefined) => void;
    id?: string;
    class?: string;
  }

  let {
    value = $bindable(),
    label,
    showLabel = false,
    placeholder = "No date",
    weekStart = 0,
    shortcuts = true,
    min,
    max,
    warnPast = false,
    locale,
    disabled = false,
    size = "md",
    onchange,
    id,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
  const triggerId = $derived(id ?? `${uid}-trigger`);
  let open = $state(false);
  let focused = $state(toISODate(new Date()));
  let trigger: HTMLButtonElement | undefined = $state();
  let layer: HTMLDivElement | undefined = $state();
  let grid: HTMLDivElement | undefined = $state();

  const today = $derived(toISODate(new Date()));
  const weeks = $derived(monthGrid(focused, weekStart));
  const month = $derived(fromISODate(focused)!.getMonth());
  const title = $derived(
    fromISODate(focused)!.toLocaleDateString(locale, {
      month: "long",
      year: "numeric",
    }),
  );
  const dayNames = $derived(
    weeks[0]!.map((iso) =>
      fromISODate(iso)!.toLocaleDateString(locale, { weekday: "narrow" }),
    ),
  );
  const past = $derived(warnPast && !!value && value < today);
  const outOfRange = (iso: string) =>
    (!!min && iso < min) || (!!max && iso > max);

  function show() {
    if (disabled) return;
    focused = value && fromISODate(value) ? value : today;
    open = true;
  }

  function hide(refocus = true) {
    open = false;
    if (refocus) trigger?.focus();
  }

  function set(iso: string | undefined) {
    if (iso && outOfRange(iso)) return;
    value = iso;
    onchange?.(iso);
    hide();
  }

  function onKey(event: KeyboardEvent) {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
      Home: () =>
        addDays(
          focused,
          -((fromISODate(focused)!.getDay() - weekStart + 7) % 7),
        ),
      End: () =>
        addDays(
          focused,
          6 - ((fromISODate(focused)!.getDay() - weekStart + 7) % 7),
        ),
    };
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      hide();
      return;
    }
    if (event.target instanceof HTMLElement && !grid?.contains(event.target)) {
      return;
    }
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      focused = move();
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      set(focused);
    }
  }

  $effect(() => {
    if (!open || !trigger || !layer) return;
    const stopFollow = follow(trigger, layer);
    const stopOutside = onPressOutside(
      () => [trigger, layer],
      () => hide(false),
    );
    return () => {
      stopFollow();
      stopOutside();
    };
  });

  // Keep focus on the focused day as it moves.
  $effect(() => {
    if (!open || !grid) return;
    grid.querySelector<HTMLElement>(`[data-date="${focused}"]`)?.focus();
  });
</script>

{#snippet button()}
  <button
    bind:this={trigger}
    id={triggerId}
    type="button"
    class="trigger {size} {className}"
    class:empty={!value}
    class:past
    {disabled}
    aria-haspopup="dialog"
    aria-expanded={open}
    aria-label={value ? `${label}: ${formatDate(value, locale)}` : label}
    onclick={() => (open ? hide() : show())}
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
    <span class="value">{value ? formatDate(value, locale) : placeholder}</span>
  </button>
{/snippet}

{#if showLabel}
  <Field {label} id={triggerId} class="mica-date-field">
    {#snippet children()}{@render button()}{/snippet}
  </Field>
{:else}
  {@render button()}
{/if}

{#if open}
  <div
    class="layer"
    role="dialog"
    aria-label={label}
    bind:this={layer}
    {@attach portal}
    {@attach containKeys(onKey)}
  >
    {#if shortcuts}
      <div class="shortcuts">
        <button type="button" onclick={() => set(today)}>Today</button>
        <button type="button" onclick={() => set(addDays(today, 1))}>
          Tomorrow
        </button>
        <button type="button" onclick={() => set(addDays(today, 7))}>
          Next week
        </button>
        {#if value}
          <button type="button" class="clear" onclick={() => set(undefined)}>
            Clear
          </button>
        {/if}
      </div>
    {/if}
    <div class="month">
      <span id="{uid}-month" class="title" aria-live="polite">{title}</span>
      <button
        type="button"
        class="nav"
        aria-label="Previous month"
        onclick={() => (focused = addMonths(focused, -1))}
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
          <path d="m15 6-6 6 6 6" />
        </svg>
      </button>
      <button
        type="button"
        class="nav"
        aria-label="Next month"
        onclick={() => (focused = addMonths(focused, 1))}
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
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
    </div>
    <div
      bind:this={grid}
      class="grid"
      role="grid"
      aria-labelledby="{uid}-month"
    >
      <div class="row" role="row">
        {#each dayNames as name, index (index)}
          <span class="dow" role="columnheader">{name}</span>
        {/each}
      </div>
      {#each weeks as week (week[0])}
        <div class="row" role="row">
          {#each week as iso (iso)}
            {@const date = fromISODate(iso)!}
            <span role="gridcell" aria-selected={iso === value}>
              <button
                type="button"
                class="day"
                class:other={date.getMonth() !== month}
                class:today={iso === today}
                class:chosen={iso === value}
                data-date={iso}
                tabindex={iso === focused ? 0 : -1}
                disabled={outOfRange(iso)}
                aria-label={date.toLocaleDateString(locale, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                aria-current={iso === today ? "date" : undefined}
                onclick={() => set(iso)}
              >
                {date.getDate()}
              </button>
            </span>
          {/each}
        </div>
      {/each}
    </div>
  </div>
{/if}

<style>
  .trigger {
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
  .trigger svg {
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
  .trigger:hover:not(:disabled) {
    border-color: var(--mica-gray-7);
  }
  .trigger[aria-expanded="true"] {
    border-color: var(--mica-accent);
    box-shadow: 0 0 0 3px var(--mica-accent-soft);
  }
  .trigger:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .trigger:disabled {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .empty .value {
    color: var(--mica-text-3);
  }
  .past,
  .past svg {
    color: var(--mica-danger-text);
  }
  .value {
    white-space: nowrap;
  }

  .layer {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--mica-z-popover);
    width: 264px;
    padding: var(--mica-space-2);
    border: var(--mica-line-width) solid var(--mica-glass-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-glass);
    -webkit-backdrop-filter: var(--mica-glass-filter);
    backdrop-filter: var(--mica-glass-filter);
    box-shadow: var(--mica-shadow);
    color: var(--mica-text);
    font: var(--mica-type-small);
    animation: pop var(--mica-duration-base) var(--mica-ease);
  }
  .shortcuts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-1);
    padding-bottom: var(--mica-space-2);
    margin-bottom: var(--mica-space-1);
    border-bottom: var(--mica-line-width) solid var(--mica-glass-line);
  }
  .shortcuts button {
    height: 24px;
    padding: 0 var(--mica-space-2);
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: var(--mica-hover);
    color: var(--mica-text);
    font: inherit;
    cursor: pointer;
  }
  .shortcuts button:hover {
    background: var(--mica-press);
  }
  .shortcuts .clear {
    margin-left: auto;
    background: none;
    color: var(--mica-text-2);
  }
  .month {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 32px;
    padding-left: 6px;
  }
  .title {
    flex: 1;
    font: var(--mica-type-label);
  }
  .nav {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: none;
    color: var(--mica-text-2);
    cursor: pointer;
  }
  .nav:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .row {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
  }
  .dow {
    display: grid;
    place-items: center;
    height: 26px;
    color: var(--mica-text-3);
    font: var(--mica-type-caption);
  }
  [role="gridcell"] {
    display: grid;
    place-items: center;
    padding: 1px;
  }
  .day {
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--mica-text);
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }
  .day:hover:not(:disabled, .chosen) {
    background: var(--mica-hover);
  }
  .day.other {
    color: var(--mica-text-3);
  }
  .day.today {
    color: var(--mica-accent-text);
    font-weight: var(--mica-weight-semibold);
  }
  .day.chosen {
    background: var(--mica-accent);
    color: var(--mica-on-accent);
  }
  .day:focus-visible,
  .nav:focus-visible,
  .shortcuts button:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
  .day:disabled {
    color: var(--mica-text-disabled);
    cursor: not-allowed;
  }
  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.98);
    }
  }
</style>
