<script lang="ts" module>
  /** The words a DurationPicker shows of its own. Pass any of them in `labels`. */
  export interface DurationPickerLabels {
    /** Names the preset buttons for screen readers. */
    presets: string;
    /** Names the typed field for screen readers. */
    typed: string;
    /** The error for text it can't read, given lengths to try ("45m"). */
    unreadable: (examples: string[]) => string;
    /** Unit letters in written lengths. */
    day: string;
    hour: string;
    minute: string;
  }
</script>

<script lang="ts">
  import { formatDuration, parseDuration } from "../utils/duration";
  import { withLabels } from "../utils/locale";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Field from "../inputs/Field.svelte";
  import TextField from "../inputs/TextField.svelte";
  import ToggleGroup from "../inputs/ToggleGroup.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "placeholder" | "onchange" | "id"
  > {
    /** The root's id. */
    id?: string;
    /** The length in minutes, or undefined when none is set. Bindable. */
    value?: number;
    /** What the length is for ("Estimate"). Names the whole picker. */
    label: string;
    /** Hide the label visually; it still names the picker. */
    hideLabel?: boolean;
    /** Label on the left and the picker on the right, as a Field's `inline`: for a settings row or a properties panel. On phones the label goes above, since the presets need the width. */
    inline?: boolean;
    /** With `inline`: the label column's width, any CSS length ("96px"). Give every row of a panel the same value so they line up. */
    labelWidth?: string;
    /** One-press lengths, in minutes. Default 15m, 30m, 1h, 2h, 4h and 1d. */
    presets?: number[];
    /**
     * Minutes in a day, for "1d" in the presets and in what people type.
     * Default 480 (8 hours). 0 turns days off.
     */
    dayMinutes?: number;
    /**
     * Its own words, for another language; each one left out stays English.
     * `presets`: "Presets"; `typed`: "Other length"; `unreadable`: (examples)
     * => "Couldn't read that. Try 45m, 1h 30m or 1d."; units `day`: "d",
     * `hour`: "h", `minute`: "m" (typed lengths are read in either).
     */
    labels?: Partial<DurationPickerLabels>;
    placeholder?: string;
    /** Help under the picker. */
    description?: string;
    /** An error of the app's own, under the picker. */
    error?: string;
    size?: "sm" | "md";
    disabled?: boolean;
    /** Called with the new minutes, or undefined when cleared. */
    onchange?: (value: number | undefined) => void;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    value = $bindable(),
    label,
    presets,
    dayMinutes = 480,
    labels,
    placeholder = "e.g. 1h 30m",
    description,
    error,
    size = "md",
    disabled = false,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<DurationPickerLabels>(
      {
        presets: "Presets",
        typed: "Other length",
        unreadable: (examples) =>
          `Couldn't read that. Try ${examples.slice(0, 2).join(", ")}${examples[2] ? ` or ${examples[2]}` : ""}.`,
        day: "d",
        hour: "h",
        minute: "m",
      },
      labels,
    ),
  );
  const options = $derived({
    dayMinutes: dayMinutes || undefined,
    units: { day: words.day, hour: words.hour, minute: words.minute },
  });
  const lengths = $derived(
    presets ?? [15, 30, 60, 120, 240, ...(dayMinutes ? [dayMinutes] : [])],
  );
  const items = $derived(
    lengths.map((minutes) => ({
      value: String(minutes),
      label: formatDuration(minutes, options),
    })),
  );

  const show = (minutes: number | undefined) =>
    minutes === undefined ? "" : formatDuration(minutes, options);

  let text = $state(show(value));
  let unreadable = $state(false);
  // Follow the value when the app or a preset changes it.
  let shown = value;
  $effect(() => {
    if (value !== shown) {
      shown = value;
      text = show(value);
      unreadable = false;
    }
  });

  function set(next: number | undefined) {
    shown = next;
    text = show(next);
    unreadable = false;
    if (next === value) return;
    value = next;
    onchange?.(next);
  }

  /** Reads the typed text when the field is left or Enter is pressed. */
  function commit() {
    if (!text.trim()) return set(undefined);
    const minutes = parseDuration(text, options);
    if (minutes === null) unreadable = true;
    else set(minutes);
  }
</script>

<Field
  {...rest}
  bind:ref
  {label}
  mode="group"
  {description}
  error={error ??
    (unreadable
      ? words.unreadable(
          [45, 90, ...(dayMinutes ? [dayMinutes] : [])].map((minutes) =>
            formatDuration(minutes, options),
          ),
        )
      : undefined)}
  class={["mica-duration-picker", className]}
>
  {#snippet children()}
    <div class="mica-duration-picker-row">
      <ToggleGroup
        {items}
        label={words.presets}
        value={value === undefined ? "" : String(value)}
        onchange={(next) => {
          if (typeof next === "string" && next) set(Number(next));
        }}
        size={size === "sm" ? "sm" : "md"}
        {disabled}
      />
      <TextField
        label={words.typed}
        hideLabel
        bind:value={text}
        {placeholder}
        size={size === "sm" ? "sm" : "md"}
        {disabled}
        invalid={unreadable || !!error}
        onblur={commit}
        onkeydown={(event: KeyboardEvent) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          } else if (event.key === "Escape" && text !== show(value)) {
            event.stopPropagation();
            text = show(value);
            unreadable = false;
          }
        }}
        class="mica-duration-picker-typed"
      />
    </div>
  {/snippet}
</Field>

<style>
  @layer mica {
    .mica-duration-picker-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mica-space-2);
    }
    .mica-duration-picker-row :global(.mica-duration-picker-typed) {
      flex: 1 1 8rem;
      min-width: 8rem;
      max-width: 12rem;
    }
    /* On a phone the presets need the width, so the label goes above. */
    @media (max-width: 639.98px) {
      :global(.mica-field.mica-duration-picker.inline) {
        display: flex;
        align-items: stretch;
      }
    }
  }
</style>
