<script lang="ts" module>
  /** The words a ProgressRing says of its own. Pass any of them in `labels`. */
  export interface ProgressRingLabels {
    /**
     * The value, read after the label when the ring is a button, given the
     * value and the max as `locale` writes them.
     */
    value: (value: string, max: string) => string;
  }
</script>

<script lang="ts">
  import "../utils/touch-target.css";
  import "../utils/visually-hidden.css";
  import type { Snippet } from "svelte";
  import type {
    ClassValue,
    HTMLAttributes,
    SVGAttributes,
  } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import { formatNumber, withLabels } from "../utils/locale";

  /** The ring's own presses take these: use `onpress` and `onlongpress`. */
  type Pressing =
    | "onclick"
    | "onkeydown"
    | "oncontextmenu"
    | "onpointerdown"
    | "onpointermove"
    | "onpointerup"
    | "onpointercancel"
    | "onpointerleave";

  type Props = Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "color" | Pressing
  > & {
    /** How much is done. At 0 the ring is only its track. */
    value: number;
    max?: number;
    /** For screen readers. Without it the ring is decoration (aria-hidden). When the ring is pressable this names the button, followed by the value ("Read, 2 of 4"). */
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
    /**
     * How a full ring looks. "ring" (default) keeps the full arc. "tick" fills
     * the circle with the color and draws a check in its on-color; reaching
     * full plays a small pop and burst (still with reduced motion). Use it at
     * 24px and up, where a done thing is worth a moment.
     */
    doneStyle?: "ring" | "tick";
    /**
     * The press switches the ring between done and not done, so screen
     * readers hear a toggle button that is pressed when full (aria-pressed).
     * Leave it off when a press adds one of several.
     */
    toggle?: boolean;
    /** Drawn in the middle of the ring, e.g. an icon, a count or an emoji. */
    children?: Snippet;
    /**
     * Its own words, for another language; each one left out stays English.
     * `value`: (value, max) => "2 of 4".
     */
    labels?: Partial<ProgressRingLabels>;
    /** Language the value is written in when the ring is a button ("de"). */
    locale?: string;
    class?: ClassValue;
    /** The root element (the button when pressable, else a span, or the bare svg), for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | SVGSVGElement | null;
  };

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
    doneStyle = "ring",
    toggle = false,
    children,
    labels,
    locale,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const id = $props.id();
  const clamped = $derived(Math.max(0, Math.min(value, max)));
  const ratio = $derived(max > 0 ? clamped / max : 0);
  const stroke = $derived(thickness ?? Math.max(2, size / 7));
  const radius = $derived((size - stroke) / 2);
  const length = $derived(2 * Math.PI * radius);
  /** Clear space between the arc and its track, plus their round ends. */
  const gap = $derived(Math.min(2 * stroke, ratio * length));
  const left = $derived((1 - ratio) * length - 2 * gap);
  const shades = $derived(color ? colorShades(color) : undefined);
  const fill = $derived(shades?.fill);
  const track = $derived(
    fill && `color-mix(in srgb, ${fill} 24%, transparent)`,
  );
  const on = $derived(shades?.on ?? "var(--mica-on-primary)");
  const pressable = $derived(!!(onpress || onlongpress));
  const full = $derived(max > 0 && clamped >= max);
  const ticked = $derived(doneStyle === "tick" && full);

  const words = $derived(
    withLabels<ProgressRingLabels>(
      { value: (value, max) => `${value} of ${max}` },
      labels,
    ),
  );
  /** A button has no value of its own, so its name carries it: "Read, 2 of 4". */
  const buttonName = $derived.by(() => {
    const text = words.value(
      formatNumber(clamped, locale),
      formatNumber(max, locale),
    );
    return label ? `${label}, ${text}` : text;
  });

  /** Counts each time the ring becomes full after it first showed, to replay the pop. */
  let pops = $state(0);
  let wasFull: boolean | undefined;
  $effect(() => {
    const now = ticked;
    if (wasFull === false && now) pops += 1;
    wasFull = now;
  });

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
    {...outer ? (rest as SVGAttributes<SVGSVGElement>) : {}}
    bind:this={() => ref, (el) => outer && (ref = el)}
    class={outer
      ? ["mica-progress-ring mica-progress-ring-ring", className]
      : "mica-progress-ring-ring"}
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
    style:--fill-track={track}
  >
    <circle
      class="mica-progress-ring-track"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke-width={stroke}
      stroke-dasharray={ratio > 0
        ? `${Math.max(0, left)} ${length}`
        : undefined}
      stroke-dashoffset={-(ratio * length + gap)}
      transform="rotate(-90 {size / 2} {size / 2})"
      visibility={left > 0 ? undefined : "hidden"}
    />
    <circle
      class="mica-progress-ring-done"
      cx={size / 2}
      cy={size / 2}
      r={radius}
      stroke-width={stroke}
      stroke-dasharray="{ratio * length} {length}"
      transform="rotate(-90 {size / 2} {size / 2})"
      visibility={ratio > 0 ? undefined : "hidden"}
    />
    {#if ticked}
      <circle
        class="mica-progress-ring-solid"
        cx={size / 2}
        cy={size / 2}
        r={size / 2}
      />
      <path
        class="mica-progress-ring-check"
        d="M7.5 12.5l3 3L16.5 9"
        pathLength="1"
        transform="scale({size / 24})"
      />
    {/if}
  </svg>
  {#if children && !ticked}<span class="mica-progress-ring-center">
      {@render children()}
    </span>{/if}
  {#if pops > 0}
    {#key pops}
      <span class="mica-progress-ring-burst" aria-hidden="true">
        <i class="mica-progress-ring-ripple"></i>
        {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
          <i class="mica-progress-ring-spark" style:--turn="{i * 45}deg"></i>
        {/each}
      </span>
    {/key}
  {/if}
{/snippet}

{#if pressable}
  <button
    type="button"
    {...rest}
    bind:this={ref}
    class={["mica-progress-ring press mica-touch-target", className]}
    class:holding
    class:ticked
    class:popped={pops > 0}
    style:--fill={fill}
    style:--on={on}
    style:--size="{size}px"
    style:--hold="{holdMs}ms"
    aria-label={buttonName}
    aria-pressed={toggle ? full : undefined}
    aria-describedby={[rest["aria-describedby"], longPressLabel && `${id}-long`]
      .filter(Boolean)
      .join(" ") || undefined}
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
    {#key pops}{@render ring()}{/key}
    {#if longPressLabel}
      <span id="{id}-long" class="mica-visually-hidden">
        {longPressLabel}: hold, or Shift+Enter
      </span>
    {/if}
  </button>
{:else if children || doneStyle === "tick"}
  <span
    {...rest}
    bind:this={ref}
    class={["mica-progress-ring", className]}
    class:ticked
    class:popped={pops > 0}
    style:--fill={fill}
    style:--on={on}
    style:--size="{size}px"
  >
    {#key pops}{@render ring()}{/key}
  </span>
{:else}
  {@render ring(true)}
{/if}

<style>
  @layer mica {
    .mica-progress-ring-ring {
      flex: none;
    }
    circle {
      fill: none;
    }
    /* Material 3's circular progress: a track in secondary-container (or a
       tint of the ring's color) that keeps clear of the arc. */
    .mica-progress-ring-track {
      stroke: var(
        --progress-track,
        var(--fill-track, var(--mica-secondary-container))
      );
      stroke-linecap: round;
      transition:
        stroke-dasharray var(--mica-duration-short3) var(--mica-easing-standard),
        stroke-dashoffset var(--mica-duration-short3)
          var(--mica-easing-standard);
    }
    /* Hidden at 0: a round cap on an empty arc draws a dot, which reads as
       a loading spinner. */
    .mica-progress-ring-done {
      stroke: var(--fill, var(--mica-primary));
      stroke-linecap: round;
      transition: stroke-dasharray var(--mica-duration-short3)
        var(--mica-easing-standard);
    }

    .mica-progress-ring-solid {
      fill: var(--fill, var(--mica-primary));
    }
    .mica-progress-ring-check {
      fill: none;
      stroke: var(--on);
      stroke-width: 2.4;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 1;
      stroke-dashoffset: 0;
    }

    /* Reaching full: the ring pops, the check draws, a ripple and eight sparks
     fly out. Only after the ring has shown, never on first paint. */
    .mica-progress-ring-burst {
      grid-area: 1 / 1;
      position: relative;
      width: 0;
      height: 0;
      pointer-events: none;
    }
    .mica-progress-ring-ripple,
    .mica-progress-ring-spark {
      position: absolute;
      border-radius: 50%;
    }
    .mica-progress-ring-ripple {
      inset: calc(var(--size) / -2);
      border: 2px solid var(--fill, var(--mica-primary));
      opacity: 0;
      animation: mica-ring-ripple 0.5s var(--mica-easing-standard-decelerate);
    }
    .mica-progress-ring-spark {
      left: -3px;
      top: -3px;
      width: 6px;
      height: 6px;
      background: var(--fill, var(--mica-primary));
      opacity: 0;
      animation: mica-ring-spark 0.55s var(--mica-easing-standard-decelerate);
    }
    .mica-progress-ring-spark:nth-child(odd) {
      left: -2px;
      top: -2px;
      width: 4px;
      height: 4px;
      background: var(--mica-on-surface-variant);
    }
    .popped .mica-progress-ring-ring {
      animation: mica-ring-pop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .popped .mica-progress-ring-check {
      animation: mica-ring-draw 0.3s var(--mica-easing-standard-decelerate)
        0.08s backwards;
    }
    @keyframes mica-ring-pop {
      from {
        transform: scale(0.82);
      }
      60% {
        transform: scale(1.08);
      }
      to {
        transform: scale(1);
      }
    }
    @keyframes mica-ring-draw {
      from {
        stroke-dashoffset: 1;
      }
    }
    @keyframes mica-ring-ripple {
      from {
        opacity: 0.5;
        transform: scale(1);
      }
      to {
        opacity: 0;
        transform: scale(1.6);
      }
    }
    @keyframes mica-ring-spark {
      from {
        opacity: 1;
        transform: rotate(var(--turn)) translateY(calc(var(--size) * -0.32));
      }
      to {
        opacity: 0;
        transform: rotate(var(--turn)) translateY(calc(var(--size) * -0.78));
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .mica-progress-ring-burst {
        display: none;
      }
      .popped .mica-progress-ring-ring,
      .popped .mica-progress-ring-check {
        animation: none;
      }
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
    span.mica-progress-ring > .mica-progress-ring-ring,
    .press > .mica-progress-ring-ring {
      grid-area: 1 / 1;
    }
    .mica-progress-ring-center {
      grid-area: 1 / 1;
      display: grid;
      place-items: center;
      max-width: 70%;
      font-size: calc(var(--size) * 0.36);
      line-height: 1;
      color: var(--mica-on-surface-variant);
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
      transition: transform var(--hold) var(--mica-easing-standard);
    }
    /* Room to tap: at least 24px whatever the ring's size. */
    .press::after {
      content: "";
      position: absolute;
      inset: min(0px, calc((var(--size) - 24px) / 2));
      border-radius: 50%;
    }
    .press:hover:not(:disabled) .mica-progress-ring-track {
      stroke: var(--mica-outline-variant);
    }
    .press.holding {
      transform: scale(0.88);
    }
    .press:active:not(.holding) {
      transform: scale(0.94);
      transition-duration: var(--mica-duration-short2);
    }
    .press:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .press:disabled {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
  }
</style>
