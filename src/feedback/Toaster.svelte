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
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { fly } from "svelte/transition";
  import { motionSafe } from "../utils/motion.svelte";
  import { withLabels } from "../utils/locale";
  import { portal } from "../utils/floating";
  import { dismiss, toastClearance, toasts, type Toast } from "./toast.svelte";

  type Props = Omit<HTMLAttributes<HTMLElement>, "class" | "children"> & {
    /** Where the stack sits. Default bottom center; phones keep it above a tab bar with `offset`. */
    position?: "bottom" | "bottom-end" | "top";
    /** Extra space from the edge, e.g. a tab bar's height. Toasts at the bottom also stack above anything marked with `keepToastsClear`, such as a CanvasToolbar. */
    offset?: number;
    /**
     * Its own words, for another language; each one left out stays English.
     * `dismiss`: "Dismiss"; `region`: "Notifications".
     */
    labels?: Partial<ToasterLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
  };

  let {
    position = "bottom",
    offset = 0,
    labels,
    class: className = "",
    ref = $bindable(null),
    onpointerenter,
    onpointerleave,
    onfocusin,
    onfocusout,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels({ dismiss: "Dismiss", region: "Notifications" }, labels),
  );

  const flyIn = motionSafe(fly);

  /** Room kept under the stack for what `keepToastsClear` marks, such as a toolbar. */
  let lift = $state(0);
  $effect(() => {
    if (position === "top" || !toasts.length) return;
    const measure = () => (lift = toastClearance(position === "bottom-end"));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });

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
  {...rest}
  bind:this={ref}
  class={["mica-toaster", position, className]}
  style:--offset="{offset}px"
  style:--lift="{lift}px"
  aria-label={words.region}
  {@attach portal}
  onpointerenter={(event) => {
    paused = true;
    onpointerenter?.(event);
  }}
  onpointerleave={(event) => {
    paused = false;
    onpointerleave?.(event);
  }}
  onfocusin={(event) => {
    paused = true;
    onfocusin?.(event);
  }}
  onfocusout={(event) => {
    paused = false;
    onfocusout?.(event);
  }}
>
  {#each toasts as item (item.id)}
    <div
      class="mica-toaster-toast {item.tone}"
      role={item.tone === "problem" ? "alert" : "status"}
      transition:flyIn={{ y: position === "top" ? -8 : 8, duration: 160 }}
      {@attach () => timed(item)}
    >
      {#if item.tone === "problem"}
        <svg
          class="mica-toaster-mark"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="7" />
          <path d="M8 4.5v4" />
          <circle cx="8" cy="11.2" r="0.9" class="mica-toaster-dot" />
        </svg>
      {/if}
      <span class="mica-toaster-text">{item.text}</span>
      {#if item.action}
        {@const action = item.action}
        <button
          type="button"
          class="mica-toaster-action"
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
        class="mica-toaster-close"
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
  @layer mica {
    .mica-toaster {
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
    /* Above a toolbar or tab bar marked with keepToastsClear, too. */
    .bottom,
    .bottom-end {
      bottom: max(
        calc(
          max(var(--mica-space-4), env(safe-area-inset-bottom)) + var(--offset)
        ),
        calc(var(--lift) + var(--mica-space-2))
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
    .mica-toaster-toast {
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
    .mica-toaster-mark {
      flex: none;
    }
    .mica-toaster-mark circle:first-child {
      fill: var(--mica-danger-solid);
    }
    .mica-toaster-mark path {
      stroke: var(--mica-on-danger);
      stroke-width: 1.6;
      stroke-linecap: round;
    }
    .mica-toaster-mark .mica-toaster-dot {
      fill: var(--mica-on-danger);
    }
    .mica-toaster-text {
      flex: 1;
      min-width: 0;
    }
    .mica-toaster-action {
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
    .mica-toaster-action:hover {
      background: color-mix(in srgb, var(--mica-accent) 22%, transparent);
    }
    .mica-toaster-close {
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
    .mica-toaster-close:hover {
      background: var(--mica-hover);
      color: var(--mica-text);
    }
    .mica-toaster-action:focus-visible,
    .mica-toaster-close:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
  }
</style>
