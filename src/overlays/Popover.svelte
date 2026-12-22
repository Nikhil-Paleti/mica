<script lang="ts" module>
  /** Props to spread onto the trigger: ids, ARIA and handlers from Bits UI. */
  export type PopoverTriggerProps = Record<string, unknown>;
</script>

<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { Popover } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { keepKey, themeHere } from "../utils/floating";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children"
  > {
    /**
     * The button that opens it. Spread the props onto it:
     * `{#snippet trigger(props)}<button {...props}>…</button>{/snippet}`
     */
    trigger: Snippet<[PopoverTriggerProps]>;
    /** What it holds: a short form, filters, details. Gets `close` to dismiss it. */
    children: Snippet<[{ close: () => void }]>;
    /** Name for screen readers when the content has no heading of its own. */
    label?: string;
    side?: "top" | "bottom" | "left" | "right";
    align?: "start" | "center" | "end";
    /** Open state. Bindable. */
    open?: boolean;
    /** Content width: "sm" 240px, "md" 320px, or "auto" to fit. */
    width?: "sm" | "md" | "auto";
    class?: ClassValue;
    /** The floating panel while it is open (null while closed): `bind:ref`. */
    ref?: HTMLDivElement | null;
    /** Called with the new state each time the popover opens or closes. */
    onopenchange?: (open: boolean) => void;
  }

  let {
    onopenchange,
    trigger,
    children,
    label,
    side = "bottom",
    align = "start",
    open = $bindable(false),
    width = "md",
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  reportOpen(
    () => open,
    () => onopenchange,
  );

  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere();
  });

  const close = () => (open = false);

  /**
   * Keys typed inside stay inside, so an app's single-key shortcuts don't
   * fire while someone fills in a field. Escape closes here rather than in
   * Bits UI's listener on document. Cmd, Ctrl and Alt chords pass.
   */
  function onKey(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    keepKey(event);
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  }
</script>

<Popover.Root bind:open>
  <Popover.Trigger>
    {#snippet child({ props })}{@render trigger(props)}{/snippet}
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Content
      {...rest as Popover.ContentProps}
      bind:ref
      {side}
      {align}
      sideOffset={6}
      collisionPadding={8}
      escapeKeydownBehavior="ignore"
    >
      {#snippet child({ wrapperProps, props })}
        <div {...wrapperProps} class="mica-popover-layer">
          <div
            {...props}
            class={["mica-popover", width, className]}
            aria-label={label ?? rest["aria-label"]}
            data-theme={theme}
            onkeydown={(event) => {
              (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(
                event,
              );
              onKey(event);
            }}
          >
            {@render children({ close })}
          </div>
        </div>
      {/snippet}
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>

<style>
  @layer mica {
    .mica-popover-layer {
      z-index: var(--mica-z-popover) !important;
    }
    /* Material 3's rich tooltip surface: surface-container, medium
       corners, elevation 2. */
    .mica-popover {
      max-width: calc(100vw - var(--mica-space-4));
      max-height: var(--bits-popover-content-available-height);
      overflow-y: auto;
      padding: var(--mica-space-4);
      border: 0;
      border-radius: var(--mica-shape-medium);
      background: var(--mica-surface-container);
      box-shadow: var(--mica-elevation-2);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      transform-origin: var(--bits-popover-content-transform-origin);
      outline: none;
    }
    .sm {
      width: var(--mica-popover-sm);
    }
    .md {
      width: var(--mica-popover-md);
    }
    .mica-popover[data-state="open"] {
      animation: enter
        max(var(--mica-duration-short3), var(--mica-reduced-fade))
        var(--mica-easing-standard-decelerate);
    }
    .mica-popover[data-state="closed"] {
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
