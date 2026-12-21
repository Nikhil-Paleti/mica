<script lang="ts" module>
  export type DotState = "ok" | "busy" | "warn" | "error" | "off";
  export const dotStates: DotState[] = ["ok", "busy", "warn", "error", "off"];
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import { mergeProps } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Tooltip, {
    type TooltipTriggerProps,
  } from "../overlays/Tooltip.svelte";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> & {
    /** ok green, busy pulsing blue, warn amber, error red, off gray. */
    state: DotState;
    /** What the state means here ("Synced", "Offline"). Read by screen readers; shown unless `hideLabel`. */
    label: string;
    /** Show only the dot; the label still names it, and shows as a tooltip. A label cut short by its space shows as a tooltip too. */
    hideLabel?: boolean;
    /** Announce changes politely, for states that change on their own (sync, connection). */
    live?: boolean;
    size?: "sm" | "md";
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    state: dotState,
    label,
    hideLabel = false,
    live = false,
    size = "md",
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  let text: HTMLElement | null = $state(null);
  /** The label doesn't fit and ends in an ellipsis. */
  let cut = $state(false);
  $effect(() => {
    void label;
    if (!text || hideLabel) {
      cut = false;
      return;
    }
    const el = text;
    const check = () => (cut = el.scrollWidth > el.clientWidth + 0.5);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  });

  /**
   * The label is already the element's text, so the tooltip only shows it
   * to the eye: no tab stop of its own and no second description. The app's
   * attributes go on top, its handlers called after the tooltip's.
   */
  function quiet(props: TooltipTriggerProps): TooltipTriggerProps {
    const {
      tabindex: _tabindex,
      "aria-describedby": _describedby,
      ...rest
    } = props;
    return rest;
  }
</script>

<Tooltip content={label} disabled={!hideLabel && !cut}>
  {#snippet trigger(props)}
    <span
      {...mergeProps(quiet(props), rest)}
      bind:this={ref}
      class={["mica-status-dot", dotState, size, className]}
      role={live ? "status" : undefined}
      data-state={dotState}
      data-cut={cut || undefined}
    >
      <i class="mica-status-dot-dot" aria-hidden="true"></i>
      <span
        class="mica-status-dot-text"
        class:mica-visually-hidden={hideLabel}
        bind:this={text}
      >
        {label}
      </span>
    </span>
  {/snippet}
</Tooltip>

<style>
  @layer mica {
    .mica-status-dot {
      --dot: var(--mica-outline);
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-status-dot-dot {
      position: relative;
      flex: none;
      width: var(--mica-dot-md);
      height: var(--mica-dot-md);
      border-radius: 50%;
      background: var(--dot);
    }
    .sm .mica-status-dot-dot {
      width: var(--mica-dot-sm);
      height: var(--mica-dot-sm);
    }
    .ok {
      --dot: var(--mica-ok-solid);
    }
    .busy {
      --dot: var(--mica-info-solid);
    }
    .warn {
      --dot: var(--mica-warn-solid);
    }
    .error {
      --dot: var(--mica-danger-solid);
    }
    .off .mica-status-dot-dot {
      background: none;
      box-shadow: inset 0 0 0 1.5px var(--mica-outline);
    }
    .busy .mica-status-dot-dot::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background: var(--dot);
      animation: pulse 1.4s var(--mica-easing-standard-decelerate) infinite;
    }
    @keyframes pulse {
      from {
        opacity: 0.6;
        transform: scale(1);
      }
      to {
        opacity: 0;
        transform: scale(2.4);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .busy .mica-status-dot-dot::after {
        animation: none;
      }
    }
    .mica-status-dot-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
