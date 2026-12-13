<script lang="ts" module>
  /** The words a Toaster says of its own. Pass any of them in `labels`. */
  export interface ToasterLabels {
    /** Name of each toast's close button. */
    dismiss: string;
    /** Name of the region the toasts appear in. */
    region: string;
  }
</script>

<script lang="ts">
  import { fly } from "svelte/transition";
  import { motionSafe } from "../utils/motion.svelte";
  import { withLabels } from "../utils/locale";
  import { portal } from "../utils/floating";
  import { dismiss, toasts, type Toast } from "./toast.svelte";

  interface Props {
    /** Where the stack sits. Default bottom center; phones keep it above a tab bar with `offset`. */
    position?: "bottom" | "bottom-end" | "top";
    /** Extra space from the edge, e.g. a tab bar's height. */
    offset?: number;
    /**
     * Its own words, for another language; each one left out stays English.
     * `dismiss`: "Dismiss"; `region`: "Notifications".
     */
    labels?: Partial<ToasterLabels>;
    /** @deprecated Use `labels.dismiss`; `dismissLabel` goes in 0.14. */
    dismissLabel?: string;
  }

  let {
    position = "bottom",
    offset = 0,
    labels,
    dismissLabel,
  }: Props = $props();

  /** `labels` is the newer prop, so its words win over `dismissLabel`. */
  const words = $derived(
    withLabels(
      { dismiss: dismissLabel ?? "Dismiss", region: "Notifications" },
      labels,
    ),
  );

  const flyIn = motionSafe(fly);

  let paused = $state(false);

  // One timer per toast; hovering or focusing the stack pauses them all.
  function timed(item: Toast) {
    if (!item.duration) return;
    let left = item.duration;
    let started = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      started = Date.now();
      timer = setTimeout(() => dismiss(item.id), left);
    };
    const pause = () => {
      clearTimeout(timer);
      left -= Date.now() - started;
    };
    $effect(() => {
      if (paused) pause();
      else run();
      return () => clearTimeout(timer);
    });
  }
</script>

<section
  class="mica-toaster toaster {position}"
  style:--offset="{offset}px"
  aria-label={words.region}
  {@attach portal}
  onpointerenter={() => (paused = true)}
  onpointerleave={() => (paused = false)}
  onfocusin={() => (paused = true)}
  onfocusout={() => (paused = false)}
>
  {#each toasts as item (item.id)}
    <div
      class="toast {item.tone}"
      role={item.tone === "problem" ? "alert" : "status"}
      transition:flyIn={{ y: position === "top" ? -8 : 8, duration: 160 }}
      {@attach () => timed(item)}
    >
      {#if item.tone === "problem"}
        <svg
          class="mark"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="7" />
          <path d="M8 4.5v4" />
          <circle cx="8" cy="11.2" r="0.9" class="dot" />
        </svg>
      {/if}
      <span class="text">{item.text}</span>
      {#if item.action}
        {@const action = item.action}
        <button
          type="button"
          class="action"
          onclick={() => {
            action.run();
            dismiss(item.id);
          }}
        >
          {action.label}
        </button>
      {/if}
      <button
        type="button"
        class="close"
        aria-label={words.dismiss}
        onclick={() => dismiss(item.id)}
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="m3 3 6 6M9 3 3 9" />
        </svg>
      </button>
    </div>
  {/each}
</section>

<style>
  .toaster {
    position: fixed;
    left: 50%;
    z-index: var(--mica-z-toast);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--mica-space-2);
    width: max-content;
    max-width: calc(100vw - 24px);
    transform: translateX(-50%);
    pointer-events: none;
  }
  .bottom,
  .bottom-end {
    bottom: calc(
      max(var(--mica-space-4), env(safe-area-inset-bottom)) + var(--offset)
    );
    flex-direction: column-reverse;
  }
  .bottom-end {
    right: var(--mica-space-4);
    left: auto;
    align-items: flex-end;
    transform: none;
  }
  .top {
    top: calc(
      max(var(--mica-space-4), env(safe-area-inset-top)) + var(--offset)
    );
  }
  .toast {
    display: flex;
    align-items: center;
    gap: var(--mica-space-3);
    max-width: 420px;
    min-height: 40px;
    padding: 6px 6px 6px var(--mica-space-4);
    border: var(--mica-line-width) solid var(--mica-glass-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-glass);
    -webkit-backdrop-filter: var(--mica-glass-filter);
    backdrop-filter: var(--mica-glass-filter);
    box-shadow: var(--mica-shadow-popover);
    color: var(--mica-text);
    font: var(--mica-type-body);
    pointer-events: auto;
  }
  .problem {
    padding-left: var(--mica-space-3);
  }
  .mark {
    flex: none;
  }
  .mark circle:first-child {
    fill: var(--mica-danger-solid);
  }
  .mark path {
    stroke: var(--mica-on-danger);
    stroke-width: 1.6;
    stroke-linecap: round;
  }
  .mark .dot {
    fill: var(--mica-on-danger);
  }
  .text {
    flex: 1;
    min-width: 0;
  }
  .action {
    flex: none;
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-2);
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: var(--mica-accent-soft);
    color: var(--mica-accent-text);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
    cursor: pointer;
  }
  .action:hover {
    background: color-mix(in srgb, var(--mica-accent) 22%, transparent);
  }
  .close {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--mica-control-sm);
    height: var(--mica-control-sm);
    padding: 0;
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: none;
    color: var(--mica-text-3);
    cursor: pointer;
  }
  .close:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .action:focus-visible,
  .close:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
</style>
