<script lang="ts" module>
  export type DotState = "ok" | "busy" | "warn" | "error" | "off";
  export const dotStates: DotState[] = ["ok", "busy", "warn", "error", "off"];
</script>

<script lang="ts">
  import Tooltip, {
    type TooltipTriggerProps,
  } from "../overlays/Tooltip.svelte";

  interface Props {
    /** ok green, busy pulsing blue, warn amber, error red, off gray. */
    state: DotState;
    /** What the state means here ("Synced", "Offline"). Read by screen readers; shown unless `hideLabel`. */
    label: string;
    /** Show only the dot; the label still names it, and shows as a tooltip. A label cut short by its space shows as a tooltip too. */
    hideLabel?: boolean;
    /** Announce changes politely, for states that change on their own (sync, connection). */
    live?: boolean;
    size?: "sm" | "md";
    class?: string;
  }

  let {
    state: dotState,
    label,
    hideLabel = false,
    live = false,
    size = "md",
    class: className = "",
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
   * to the eye: no tab stop of its own and no second description.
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
      {...quiet(props)}
      class="mica-status-dot {dotState} {size} {className}"
      role={live ? "status" : undefined}
      data-state={dotState}
      data-cut={cut || undefined}
    >
      <i class="dot" aria-hidden="true"></i>
      <span class="text" class:hidden={hideLabel} bind:this={text}>
        {label}
      </span>
    </span>
  {/snippet}
</Tooltip>

<style>
  .mica-status-dot {
    --dot: var(--mica-gray-8);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    font: var(--mica-type-small);
    color: var(--mica-text-2);
  }
  .dot {
    position: relative;
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--dot);
  }
  .sm .dot {
    width: 6px;
    height: 6px;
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
  .off .dot {
    background: none;
    box-shadow: inset 0 0 0 1.5px var(--mica-gray-8);
  }
  .busy .dot::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: var(--dot);
    animation: pulse 1.4s var(--mica-ease-out) infinite;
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
    .busy .dot::after {
      animation: none;
    }
  }
  .text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .text.hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }
</style>
