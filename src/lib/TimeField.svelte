<script lang="ts">
  import { addMinutes, formatTime, parseTime } from "./dates";

  interface Props {
    /** "HH:MM", 24-hour, or undefined. Bindable. */
    value?: string;
    /** What the time is ("Start"). Names the field. */
    label: string;
    /** Show 9:30 PM (default) or 21:30. Typing accepts both. */
    hour12?: boolean;
    /** Minutes the arrow keys move by. */
    step?: number;
    placeholder?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    onchange?: (value: string | undefined) => void;
    id?: string;
    class?: string;
  }

  let {
    value = $bindable(),
    label,
    hour12 = true,
    step = 15,
    placeholder,
    disabled = false,
    size = "md",
    onchange,
    id,
    class: className = "",
  }: Props = $props();

  let text = $state("");
  let editing = $state(false);
  let invalid = $state(false);

  const shown = $derived(
    editing ? text : value ? formatTime(value, hour12) : "",
  );

  function commit() {
    editing = false;
    const raw = text.trim();
    if (!raw) {
      invalid = false;
      if (value !== undefined) {
        value = undefined;
        onchange?.(undefined);
      }
      return;
    }
    const parsed = parseTime(raw);
    invalid = !parsed;
    if (parsed && parsed !== value) {
      value = parsed;
      onchange?.(parsed);
    }
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const from = (editing && parseTime(text)) || value || "09:00";
      const next = addMinutes(from, event.key === "ArrowUp" ? step : -step);
      editing = false;
      invalid = false;
      value = next;
      onchange?.(next);
    } else if (event.key === "Enter") {
      commit();
    } else if (event.key === "Escape" && editing) {
      event.preventDefault();
      editing = false;
      invalid = false;
    }
  }
</script>

<span class="time {size} {className}" class:invalid>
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
  <input
    {id}
    type="text"
    inputmode="text"
    aria-label={label}
    aria-invalid={invalid || undefined}
    placeholder={placeholder ?? (hour12 ? "9:00 AM" : "09:00")}
    autocomplete="off"
    spellcheck="false"
    {disabled}
    value={shown}
    oninput={(event) => {
      editing = true;
      text = event.currentTarget.value;
    }}
    onfocus={(event) => {
      text = event.currentTarget.value;
      event.currentTarget.select();
    }}
    onblur={commit}
    onkeydown={onKey}
  />
</span>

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
  .invalid,
  .invalid:focus-within {
    border-color: var(--mica-danger-solid);
    box-shadow: 0 0 0 3px var(--mica-danger-soft);
  }
  .time:has(input:disabled) {
    opacity: var(--mica-disabled-opacity);
  }
  input {
    flex: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-family: var(--mica-font-sans);
    font-variant-numeric: tabular-nums;
    outline: none;
  }
  input::placeholder {
    color: var(--mica-text-3);
  }
  /* iOS zooms the page into fields with text under 16px. */
  @media (pointer: coarse) {
    input {
      font-size: max(var(--mica-font-size-touch), 1em);
    }
  }
</style>
