<script module lang="ts">
  import { formatLength } from "../utils/dates";

  /** The words a TimerBar says of its own. Pass any of them in `labels`. */
  export interface TimerBarLabels {
    /** Name of the bar, given the tag when there is one. */
    running: (tag?: string) => string;
    /** Name of the stop button. */
    stop: string;
  }
</script>

<!--
  The one running timer: what is timed, a ticking clock and a stop button.
  Show one where people will see it (the top of the sidebar, above a tab
  bar on phones), never more than one; start timers with TimerToggle.
-->
<script lang="ts">
  import "../utils/touch-target.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title"
  > & {
    /** When the timer started, in ms since the epoch (Date.now()). */
    since: number;
    /** What is being timed. */
    title: string;
    /** A short id shown before the title in mono ("ENG-12"). */
    tag?: string;
    /** Time already logged before `since`, in ms, added to the clock. */
    offset?: number;
    /** Opens what is being timed. Without it the title is plain text. */
    onopen?: () => void;
    onstop: () => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `running`: (tag) => "Timer running on ENG-12" ("Timer running" with no
     * tag); `stop`: "Stop timer".
     */
    labels?: Partial<TimerBarLabels>;
    size?: "sm" | "md";
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    since,
    title,
    tag,
    offset = 0,
    onopen,
    onstop,
    labels,
    size = "sm",
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<TimerBarLabels>(
      {
        running: (tag) => `Timer running${tag ? ` on ${tag}` : ""}`,
        stop: "Stop timer",
      },
      labels,
    ),
  );

  let now = $state(Date.now());
  $effect(() => {
    now = Date.now();
    const tick = setInterval(() => (now = Date.now()), 1000);
    return () => clearInterval(tick);
  });

  const clock = $derived(
    formatLength(Math.floor((now - since + offset) / 1000)),
  );
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-timer-bar", size, className]}
  role="group"
  aria-label={words.running(tag)}
>
  <span class="mica-timer-bar-live" aria-hidden="true"></span>
  {#if onopen}
    <button type="button" class="mica-timer-bar-what" onclick={onopen}>
      {#if tag}<span class="mica-timer-bar-tag">{tag}</span>{/if}
      <span class="mica-timer-bar-title">{title}</span>
    </button>
  {:else}
    <span class="mica-timer-bar-what">
      {#if tag}<span class="mica-timer-bar-tag">{tag}</span>{/if}
      <span class="mica-timer-bar-title">{title}</span>
    </span>
  {/if}
  <time class="mica-timer-bar-clock" aria-label="Elapsed {clock}">{clock}</time>
  <button
    type="button"
    class="mica-timer-bar-stop mica-touch-target"
    aria-label={words.stop}
    title={words.stop}
    onclick={onstop}
  >
    <svg viewBox="0 -960 960 960" aria-hidden="true">
      <path
        d="M240-320v-320q0-33 23.5-56.5T320-720h320q33 0 56.5 23.5T720-640v320q0 33-23.5 56.5T640-240H320q-33 0-56.5-23.5T240-320Z"
      />
    </svg>
  </button>
</div>

<style>
  @layer mica {
    /* A pill in the success container: body-medium (sm) or body-large (md)
       on-surface, with a Material 3 icon button to stop it (32 with a 20px
       icon at sm, 40 with 24px at md). */
    .mica-timer-bar {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
      padding: var(--mica-space-1) var(--mica-space-1) var(--mica-space-1)
        var(--mica-space-4);
      border-radius: var(--mica-shape-full);
      background: var(--mica-ok-soft);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .md {
      padding: var(--mica-space-2) var(--mica-space-2) var(--mica-space-2)
        var(--mica-space-6);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
    }
    .mica-timer-bar-live {
      flex: none;
      width: var(--mica-dot-md);
      height: var(--mica-dot-md);
      border-radius: var(--mica-shape-full);
      background: var(--mica-ok-solid);
      animation: pulse 1.6s ease-in-out infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.35;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .mica-timer-bar-live {
        animation: none;
      }
    }
    .mica-timer-bar-what {
      display: flex;
      flex: 1;
      gap: var(--mica-space-2);
      min-width: 0;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      text-align: left;
    }
    button.mica-timer-bar-what {
      cursor: pointer;
    }
    button.mica-timer-bar-what:hover .mica-timer-bar-title {
      text-decoration: underline;
    }
    button.mica-timer-bar-what:focus-visible {
      border-radius: var(--mica-shape-extra-small);
      outline: var(--mica-focus-outline);
    }
    .mica-timer-bar-tag {
      flex: none;
      color: var(--mica-on-surface-variant);
      font-family: var(--mica-font-mono);
      letter-spacing: 0;
    }
    .mica-timer-bar-title {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .mica-timer-bar-clock {
      flex: none;
      color: var(--mica-ok-text);
      font-family: var(--mica-font-mono);
      font-variant-numeric: tabular-nums;
      letter-spacing: 0;
    }
    .mica-timer-bar-stop {
      display: grid;
      flex: none;
      place-items: center;
      width: var(--mica-control-sm);
      height: var(--mica-control-sm);
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: none;
      color: var(--mica-on-surface-variant);
      cursor: pointer;
    }
    .mica-timer-bar-stop svg {
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
      fill: currentColor;
    }
    .md .mica-timer-bar-stop {
      width: var(--mica-control-md);
      height: var(--mica-control-md);
    }
    .md .mica-timer-bar-stop svg {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .mica-timer-bar-stop:hover {
      background: color-mix(
        in srgb,
        var(--mica-error) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-error);
    }
    .mica-timer-bar-stop:active {
      background: color-mix(
        in srgb,
        var(--mica-error) var(--mica-state-pressed),
        transparent
      );
      color: var(--mica-error);
    }
    .mica-timer-bar-stop:focus-visible {
      outline: var(--mica-focus-outline);
    }
  }
</style>
