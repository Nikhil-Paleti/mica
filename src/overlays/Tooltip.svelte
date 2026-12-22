<script lang="ts" module>
  /** Props to spread onto the trigger: ids, ARIA and handlers from Bits UI. */
  export type TooltipTriggerProps = Record<string, unknown>;
</script>

<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { Tooltip } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { themeHere } from "../utils/floating";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "content"
  > {
    /** What the tooltip says. A short phrase; never the only way to learn something. */
    content: string | Snippet;
    /**
     * The element it describes. Spread the props onto it:
     * `{#snippet trigger(props)}<button {...props}>…</button>{/snippet}`
     */
    trigger: Snippet<[TooltipTriggerProps]>;
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    /** Milliseconds of hover before it shows. */
    delay?: number;
    /** Open state. Bindable. */
    open?: boolean;
    disabled?: boolean;
    /** The trigger's own `id`, when it has one. */
    triggerId?: string;
    class?: ClassValue;
    /** The floating panel while it is open (null while closed): `bind:ref`. */
    ref?: HTMLDivElement | null;
    /** Called with the new state each time the tooltip opens or closes. */
    onopenchange?: (open: boolean) => void;
  }

  let {
    onopenchange,
    content,
    trigger,
    side = "top",
    align = "center",
    delay = 400,
    open = $bindable(false),
    disabled = false,
    triggerId,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  reportOpen(
    () => open,
    () => onopenchange,
  );

  /** Names the trigger, so a tooltip opened from code knows its anchor. */
  const uid = $props.id();
  const anchor = $derived(triggerId ?? uid);
  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere(document.getElementById(anchor));
  });
</script>

<Tooltip.Provider delayDuration={delay} {disabled} ignoreNonKeyboardFocus>
  <Tooltip.Root bind:open triggerId={anchor}>
    <Tooltip.Trigger id={anchor}>
      {#snippet child({ props })}{@render trigger(props)}{/snippet}
    </Tooltip.Trigger>
    <Tooltip.Portal>
      <Tooltip.Content
        {...rest as Tooltip.ContentProps}
        bind:ref
        {side}
        {align}
        sideOffset={4}
        collisionPadding={8}
      >
        {#snippet child({ wrapperProps, props })}
          <div {...wrapperProps} class="mica-tooltip-layer">
            <div
              {...props}
              role="tooltip"
              class={["mica-tooltip", className]}
              data-theme={theme}
            >
              {#if typeof content === "string"}{content}{:else}{@render content()}{/if}
            </div>
          </div>
        {/snippet}
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
</Tooltip.Provider>

<style>
  @layer mica {
    .mica-tooltip-layer {
      z-index: var(--mica-z-popover) !important;
    }
    /* Material 3's plain tooltip: inverse-surface, extra-small corners,
       body-small, at least 24 high. */
    .mica-tooltip {
      box-sizing: border-box;
      max-width: min(320px, calc(100vw - var(--mica-space-4)));
      min-height: var(--mica-space-6);
      padding: var(--mica-space-1) var(--mica-space-2);
      border-radius: var(--mica-shape-extra-small);
      background: var(--mica-inverse-surface);
      color: var(--mica-inverse-on-surface);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      transform-origin: var(--bits-tooltip-content-transform-origin);
    }
    /* Key caps in a tooltip take its inverse colors. */
    .mica-tooltip :global(.mica-kbd-cap) {
      background: color-mix(in srgb, currentColor 16%, transparent);
      color: inherit;
    }
    .mica-tooltip[data-state="delayed-open"],
    .mica-tooltip[data-state="instant-open"] {
      animation: enter
        max(var(--mica-duration-short3), var(--mica-reduced-fade))
        var(--mica-easing-standard-decelerate);
    }
    .mica-tooltip[data-state="closed"] {
      animation: leave
        max(var(--mica-duration-short2), var(--mica-reduced-fade))
        var(--mica-easing-standard-accelerate);
    }
    @keyframes enter {
      from {
        opacity: 0;
        transform: scale(var(--mica-enter-scale));
      }
    }
    @keyframes leave {
      to {
        opacity: 0;
        transform: scale(var(--mica-enter-scale));
      }
    }
  }
</style>
