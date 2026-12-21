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
  <svg viewBox="0 -960 960 960" aria-hidden="true">
    {#if running}
      <path
        d="M240-320v-320q0-33 23.5-56.5T320-720h320q33 0 56.5 23.5T720-640v320q0 33-23.5 56.5T640-240H320q-33 0-56.5-23.5T240-320Z"
      />
    {:else}
      <path
        d="M320-273v-414q0-17 12-28.5t28-11.5q5 0 10.5 1.5T381-721l326 207q9 6 13.5 15t4.5 19q0 10-4.5 19T707-446L381-239q-5 3-10.5 4.5T360-233q-16 0-28-11.5T320-273Z"
      />
    {/if}
  </svg>
</button>

<style>
  @layer mica {
    /* A Material 3 icon button: md 40 with a 24px icon, sm 32 with 20px;
       on-surface-variant with a state layer, and filled in the success
       color while it runs. */
    .mica-timer-toggle {
      display: inline-grid;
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
      transition:
        background var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard),
        opacity var(--mica-duration-short2) var(--mica-easing-standard);
    }
    svg {
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
      fill: currentColor;
    }
    .md {
      width: var(--mica-control-md);
      height: var(--mica-control-md);
    }
    .md svg {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .mica-timer-toggle:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
    }
    .mica-timer-toggle:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .running {
      background: var(--mica-ok-solid);
      color: var(--mica-on-ok);
    }
    .running:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-ok) var(--mica-state-hover),
        var(--mica-ok-solid)
      );
    }
    .running:active {
      background: color-mix(
        in srgb,
        var(--mica-on-ok) var(--mica-state-pressed),
        var(--mica-ok-solid)
      );
    }
    .mica-timer-toggle:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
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
    /* Touch screens: the press area grows to 48px around the button, which
     looks the same, so a thumb can hit it in a list row. */
    @media (pointer: coarse) {
      .mica-timer-toggle {
        position: relative;
      }
      .mica-timer-toggle::before {
        content: "";
        position: absolute;
        inset: min(0px, calc((100% - var(--mica-control-lg)) / 2));
      }
    }
  }
</style>
