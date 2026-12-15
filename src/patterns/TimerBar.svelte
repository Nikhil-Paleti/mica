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
    class="mica-timer-bar-stop"
    aria-label={words.stop}
    title={words.stop}
    onclick={onstop}
  >
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect x="1" y="1" width="8" height="8" rx="1.5" fill="currentColor" />
    </svg>
  </button>
</div>

<style>
  @layer mica {
    .mica-timer-bar {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
      padding: var(--mica-space-1) var(--mica-space-1) var(--mica-space-1)
        var(--mica-space-3);
      border-radius: var(--mica-radius-lg);
      background: var(--mica-ok-soft);
      font: var(--mica-type-small);
    }
    .md {
      padding: var(--mica-space-2) var(--mica-space-2) var(--mica-space-2)
        var(--mica-space-4);
      font: var(--mica-type-body);
    }
    .mica-timer-bar-live {
      flex: none;
      width: 7px;
      height: 7px;
      border-radius: var(--mica-radius-full);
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
      color: var(--mica-text);
      text-align: left;
    }
    button.mica-timer-bar-what {
      cursor: pointer;
    }
    button.mica-timer-bar-what:hover .mica-timer-bar-title {
      text-decoration: underline;
    }
    .mica-timer-bar-tag {
      flex: none;
      color: var(--mica-text-2);
      font-family: var(--mica-font-mono);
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
    }
    .mica-timer-bar-stop {
      display: grid;
      flex: none;
      place-items: center;
      width: var(--mica-control-sm);
      height: var(--mica-control-sm);
      padding: 0;
      border: 0;
      border-radius: var(--mica-radius-md);
      background: none;
      color: var(--mica-text-2);
      cursor: pointer;
    }
    .mica-timer-bar-stop:hover {
      background: var(--mica-hover);
      color: var(--mica-danger-text);
    }
  }
</style>
