<script lang="ts">
  import type { Snippet } from "svelte";
  import { colorValue } from "./color";

  interface Props {
    value: number;
    max?: number;
    /** For screen readers. Without it the ring is decoration (aria-hidden). When the ring is pressable this names the button. */
    label?: string;
    /** Ring color: a label hue name, a token, or any CSS color. Default accent. */
    color?: string;
    /** Diameter in px. 14 next to text (default), 16 in nav, 20 and up for stats. */
    size?: number;
    /** Ring thickness in px. Default scales with size. */
    thickness?: number;
    /** Makes the ring a button. Called on click, tap, Enter or Space. */
    onpress?: () => void;
    /** Called on a long press (holdMs), a right-click, Shift+Enter or the context-menu key. A long press never also presses. */
    onlongpress?: () => void;
    /** Says what a long press does, for screen readers ("Skip today"). */
    longPressLabel?: string;
    /** How long a press must be held to count as long. Default 500ms. */
    holdMs?: number;
    disabled?: boolean;
    /** Drawn in the middle of the ring, e.g. an icon, a count or an emoji. */
    children?: Snippet;
    class?: string;
  }

  let {
    value,
    max = 100,
    label,
    color,
    size = 14,
    thickness,
    onpress,
    onlongpress,
    longPressLabel,
    holdMs = 500,
    disabled = false,
    children,
    class: className = "",
  }: Props = $props();

  const id = $props.id();
  const clamped = $derived(Math.max(0, Math.min(value, max)));
  const ratio = $derived(max > 0 ? clamped / max : 0);
  const stroke = $derived(thickness ?? Math.max(2, size / 7));
  const radius = $derived((size - stroke) / 2);
  const length = $derived(2 * Math.PI * radius);
  const fill = $derived(colorValue(color));
  const pressable = $derived(!!(onpress || onlongpress));

  let timer: ReturnType<typeof setTimeout> | undefined;
  let start: { x: number; y: number } | undefined;
  /** A long press just fired, so the click that follows is swallowed. */
  let held = false;
  let holding = $state(false);

  function cancel() {
    clearTimeout(timer);
    timer = undefined;
    start = undefined;
    holding = false;
  }

  function long() {
    cancel();
    held = true;
    onlongpress?.();
  }

  function down(event: PointerEvent) {
    held = false;
    if (!onlongpress || disabled || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY };
    holding = true;
    timer = setTimeout(long, holdMs);
  }

  function move(event: PointerEvent) {
    if (!start) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) {
      cancel();
    }
  }

  function click(event: MouseEvent) {
    cancel();
    if (held) {
      held = false;
      event.preventDefault();
      return;
    }
    onpress?.();
  }

  function key(event: KeyboardEvent) {
    if (!onlongpress) return;
    if (
      (event.key === "Enter" && event.shiftKey) ||
      event.key === "ContextMenu"
    ) {
      event.preventDefault();
      long();
      held = false;
    }
  }

  function menu(event: MouseEvent) {
    if (!onlongpress) return;
    // Touch browsers fire contextmenu on a long press too; only one may count.
    event.preventDefault();
    if (held) return;
    long();
    // A right-click is not followed by a click, so don't swallow the next one.
    if (event.button === 2) held = false;
  }
</script>

{#snippet ring(outer = false)}
  <svg
    class={outer ? `mica-progress-ring ring ${className}` : "ring"}
    width={size}
    height={size}
    viewBox="0 0 {size} {size}"
    role={label && !pressable ? "progressbar" : undefined}
    aria-label={pressable ? undefined : label}
    aria-hidden={label && !pressable ? undefined : "true"}
    aria-valuemin={label && !pressable ? 0 : undefined}
    aria-valuemax={label && !pressable ? max : undefined}
    aria-valuenow={label && !pressable ? clamped : undefined}
    style:--fill={outer ? fill : undefined}
  >
    <circle
      class="track"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke-width={stroke}
    />
    <circle
      class="done"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke-width={stroke}
      stroke-dasharray="{ratio * length} {length}"
      transform="rotate(-90 {size / 2} {size / 2})"
    />
  </svg>
  {#if children}<span class="center">{@render children()}</span>{/if}
{/snippet}

{#if pressable}
  <button
    type="button"
    class="mica-progress-ring press {className}"
    class:holding
    style:--fill={fill}
    style:--size="{size}px"
    style:--hold="{holdMs}ms"
    aria-label={label}
    aria-describedby={longPressLabel ? `${id}-long` : undefined}
    aria-keyshortcuts={onlongpress ? "Shift+Enter" : undefined}
    {disabled}
    data-value={clamped}
    onpointerdown={down}
    onpointermove={move}
    onpointerup={cancel}
    onpointercancel={cancel}
    onpointerleave={cancel}
    onclick={click}
    onkeydown={key}
    oncontextmenu={menu}
  >
    {@render ring()}
    {#if longPressLabel}
      <span id="{id}-long" class="hint">
        {longPressLabel}: hold, or Shift+Enter
      </span>
    {/if}
  </button>
{:else if children}
  <span
    class="mica-progress-ring {className}"
    style:--fill={fill}
    style:--size="{size}px"
  >
    {@render ring()}
  </span>
{:else}
  {@render ring(true)}
{/if}

<style>
  .ring {
    flex: none;
  }
  circle {
    fill: none;
  }
  .track {
    stroke: var(--mica-gray-5);
  }
  .done {
    stroke: var(--fill, var(--mica-accent));
    stroke-linecap: round;
    transition: stroke-dasharray var(--mica-duration-base) var(--mica-ease);
  }

  span.mica-progress-ring,
  .press {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: none;
    width: var(--size);
    height: var(--size);
  }
  span.mica-progress-ring > .ring,
  .press > .ring {
    grid-area: 1 / 1;
  }
  .center {
    grid-area: 1 / 1;
    display: grid;
    place-items: center;
    max-width: 70%;
    font-size: calc(var(--size) * 0.36);
    line-height: 1;
    color: var(--mica-text-2);
  }

  .press {
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    transition: transform var(--hold) var(--mica-ease);
  }
  /* Room to tap: at least 24px whatever the ring's size. */
  .press::after {
    content: "";
    position: absolute;
    inset: min(0px, calc((var(--size) - 24px) / 2));
    border-radius: 50%;
  }
  .press:hover:not(:disabled) .track {
    stroke: var(--mica-gray-6);
  }
  .press.holding {
    transform: scale(0.88);
  }
  .press:active:not(.holding) {
    transform: scale(0.94);
    transition-duration: var(--mica-duration-fast);
  }
  .press:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .press:disabled {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .hint {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
