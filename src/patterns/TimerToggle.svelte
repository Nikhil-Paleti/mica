<!--
  A small start/stop button for timing one item, on each row or card that
  can be timed. With `reveal` it shows on hover in dense lists and always
  while running. Pair it with one TimerBar for the timer that runs.
-->
<script lang="ts">
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";

  type Props = Omit<
    HTMLButtonAttributes,
    "children" | "class" | "onchange" | "aria-pressed"
  > & {
    /** Whether this thing's timer runs. */
    running: boolean;
    /** Accessible name, the same whether it runs or not: "Timer for ENG-12". */
    label: string;
    /** Called with the state a press asks for: true to start, false to stop. */
    onchange?: (running: boolean) => void;
    /** Shown as the tooltip while stopped. */
    startLabel?: string;
    /** Shown as the tooltip while running. */
    stopLabel?: string;
    /**
     * Only show while stopped on hover or focus of the nearest
     * `.mica-reveal-scope` ancestor (a row, a card). Always shown while
     * running, and on touch screens.
     */
    reveal?: boolean;
    size?: "sm" | "md";
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
  };

  let {
    running,
    label,
    onchange,
    startLabel = "Start timer",
    stopLabel = "Stop timer",
    reveal = false,
    size = "sm",
    class: className = "",
    ref = $bindable(null),
    onclick,
    ...rest
  }: Props = $props();

  const hint = $derived(running ? stopLabel : startLabel);
</script>

<button
  type="button"
  {...rest}
  bind:this={ref}
  class={["mica-timer-toggle", size, className]}
  class:running
  class:reveal
  aria-label={label}
  aria-pressed={running}
  title={hint}
  onclick={(event) => {
    // Inside a row, a press here is only the timer's, not the row's.
    event.stopPropagation();
    onclick?.(event);
    onchange?.(!running);
  }}
>
  {#if running}
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <rect x="1.5" y="1.5" width="7" height="7" rx="1.5" />
    </svg>
  {:else}
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path
        d="M2.5 1.6v6.8a.6.6 0 0 0 .9.5l5.4-3.4a.6.6 0 0 0 0-1L3.4 1.1a.6.6 0 0 0-.9.5Z"
      />
    </svg>
  {/if}
</button>

<style>
  @layer mica {
    .mica-timer-toggle {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 22px;
      height: 22px;
      padding: 0;
      border: 0;
      border-radius: var(--mica-radius-full);
      background: none;
      color: var(--mica-text-3);
      cursor: pointer;
      transition:
        background var(--mica-duration-fast) var(--mica-ease),
        color var(--mica-duration-fast) var(--mica-ease),
        opacity var(--mica-duration-fast) var(--mica-ease);
    }
    .md {
      width: var(--mica-control-sm);
      height: var(--mica-control-sm);
    }
    .md svg {
      width: 12px;
      height: 12px;
    }
    svg {
      fill: currentColor;
    }
    .mica-timer-toggle:hover {
      background: var(--mica-ok-soft);
      color: var(--mica-ok-text);
    }
    .running {
      background: var(--mica-ok-solid);
      color: var(--mica-on-ok);
    }
    .running:hover {
      background: var(--mica-ok-solid);
      color: var(--mica-on-ok);
    }
    .mica-timer-toggle:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 2px;
    }
    .reveal:not(.running) {
      opacity: 0;
    }
    :global(.mica-reveal-scope:hover) .reveal,
    :global(.mica-reveal-scope:focus-within) .reveal,
    .reveal:focus-visible {
      opacity: 1;
    }
    /* Touch screens can't hover, so the toggle always shows there. */
    @media (hover: none) {
      .reveal:not(.running) {
        opacity: 1;
      }
    }
    /* Touch screens: the press area grows to 40px around the button, which
     looks the same, so a thumb can hit it in a list row. */
    @media (pointer: coarse) {
      .mica-timer-toggle {
        position: relative;
      }
      .mica-timer-toggle::before {
        content: "";
        position: absolute;
        inset: min(0px, calc((100% - var(--mica-control-md)) / 2));
      }
    }
  }
</style>
