<script lang="ts">
  import { formatDuration, parseDuration } from "../utils/duration";
  import Field from "../inputs/Field.svelte";
  import TextField from "../inputs/TextField.svelte";
  import ToggleGroup from "../inputs/ToggleGroup.svelte";

  interface Props {
    /** The length in minutes, or undefined when none is set. Bindable. */
    value?: number;
    /** What the length is for ("Estimate"). Names the whole picker. */
    label: string;
    /** One-press lengths, in minutes. Default 15m, 30m, 1h, 2h, 4h and 1d. */
    presets?: number[];
    /**
     * Minutes in a day, for "1d" in the presets and in what people type.
     * Default 480 (8 hours). 0 turns days off.
     */
    dayMinutes?: number;
    /** Names the typed field for screen readers. */
    typedLabel?: string;
    placeholder?: string;
    /** Help under the picker. */
    description?: string;
    /** An error of the app's own, under the picker. */
    error?: string;
    size?: "sm" | "md";
    disabled?: boolean;
    /** Called with the new minutes, or undefined when cleared. */
    onchange?: (value: number | undefined) => void;
    class?: string;
  }

  let {
    value = $bindable(),
    label,
    presets,
    dayMinutes = 480,
    typedLabel = "Other length",
    placeholder = "e.g. 1h 30m",
    description,
    error,
    size = "md",
    disabled = false,
    onchange,
    class: className = "",
  }: Props = $props();

  const options = $derived({ dayMinutes: dayMinutes || undefined });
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
  {label}
  mode="group"
  {description}
  error={error ??
    (unreadable
      ? `Couldn't read that. Try 45m, 1h 30m${dayMinutes ? " or 1d" : ""}.`
      : undefined)}
  class="mica-duration-picker {className}"
>
  {#snippet children()}
    <div class="row">
      <ToggleGroup
        {items}
        label="Presets"
        value={value === undefined ? "" : String(value)}
        onchange={(next) => {
          if (typeof next === "string" && next) set(Number(next));
        }}
        size={size === "sm" ? "sm" : "md"}
        {disabled}
      />
      <TextField
        label={typedLabel}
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
        class="typed"
      />
    </div>
  {/snippet}
</Field>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-2);
  }
  .row :global(.typed) {
    flex: 1 1 8rem;
    min-width: 8rem;
    max-width: 12rem;
  }
</style>
