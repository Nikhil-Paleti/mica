<script lang="ts" module>
  /** The words a Sheet says of its own. Pass any of them in `labels`. */
  export interface SheetLabels {
    /** Name of the close button. */
    close: string;
    /** Name of a bottom sheet's drag handle. */
    handle: string;
  }
</script>

<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { withLabels } from "../utils/locale";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { MediaQuery } from "svelte/reactivity";
  import { breakpoints } from "../foundations/breakpoints";
  import ModalCore from "./ModalCore.svelte";
  import Panel from "../layout/Panel.svelte";
  import SheetHandle from "./SheetHandle.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "onclose"
  > {
    /** Open or closed. Bind it: the sheet sets it to false when it closes itself. */
    open?: boolean;
    /** Heading; also names the sheet for screen readers. */
    title?: string;
    /** Custom header content in place of `title`, e.g. an ID and a title. Pass `label` with it. */
    header?: Snippet;
    /** Name for screen readers when there is no `title`. */
    label?: string;
    /** Buttons in the header, left of the close button. */
    actions?: Snippet;
    /** Sticky footer, e.g. Save and Cancel. */
    footer?: Snippet;
    children: Snippet;
    /**
     * Modal (default): a scrim covers the page, which can't be used until the
     * sheet closes; a click on the scrim closes it. Not modal: the page stays
     * usable beside the sheet (an item open next to its list), with no scrim.
     */
    modal?: boolean;
    /** Padding inside the body. Turn off for edge-to-edge lists. */
    padded?: boolean;
    /** Width on wide screens, any CSS length. Default `--mica-sheet-width` (480px). */
    width?: string;
    /**
     * Below this screen width, in px, the sheet takes the whole screen and
     * slides up. Default 640 (`breakpoints.sm`). Set it to the width where the
     * app's own phone layout starts, so the sheet changes with the rest.
     */
    fullscreenBelow?: number;
    /**
     * Below `fullscreenBelow`, a bottom sheet instead of the whole screen: as
     * tall as its content, half the screen at first, with a drag handle for
     * the rest and to close it. For the details beside a page, which a phone
     * has no room for. The handle takes the close button's place.
     */
    bottom?: boolean;
    /** The sheet's element while it is open, e.g. to scroll it or find a field in it: `bind:ref`. */
    ref?: HTMLElement | null;
    /** Called after the sheet closes, however it closed. */
    onclose?: () => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `close`: "Close"; `handle`: "Drag handle".
     */
    labels?: Partial<SheetLabels>;
    class?: ClassValue;
    /** Called with the new state each time the sheet opens or closes. */
    onopenchange?: (open: boolean) => void;
  }

  let {
    onopenchange,
    open = $bindable(false),
    title,
    header,
    label,
    actions,
    footer,
    children,
    modal = true,
    padded = true,
    width,
    fullscreenBelow = breakpoints.sm,
    bottom = false,
    ref = $bindable(null),
    onclose,
    labels,
    class: className = "",
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels({ close: "Close", handle: "Drag handle" }, labels),
  );

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const phone = $derived(
    new MediaQuery(`(width < ${fullscreenBelow}px)`, false),
  );
  function hide() {
    open = false;
  }
</script>

<ModalCore
  {...rest}
  bind:open
  bind:ref
  {modal}
  {onclose}
  outside={modal ? "close" : "ignore"}
  leaveHandledEscape
>
  {#snippet surface({ props })}
    <div
      {...props}
      class={["mica-sheet", className]}
      class:modal
      class:full={phone.current && !bottom}
      class:bottom={phone.current && bottom}
      aria-modal={modal ? "true" : undefined}
      aria-label={title ?? label ?? rest["aria-label"]}
      style:--width={width}
    >
      {#if phone.current && bottom}
        <SheetHandle label={words.handle} onclose={hide} />
      {/if}
      <Panel
        {title}
        {header}
        {actions}
        {footer}
        {padded}
        closeLabel={words.close}
        label={title ? undefined : label}
        onclose={phone.current && bottom ? undefined : hide}
        element="div"
        class="mica-sheet-panel"
      >
        {@render children()}
      </Panel>
    </div>
  {/snippet}
</ModalCore>

<style>
  @layer mica {
    /* Wide screens: Material 3's modal side sheet, full height on the right,
       surface-container-low with large corners on its open edge. */
    .mica-sheet {
      /* The screen's height, less an on-screen keyboard (utils/keyboard.ts). */
      --room: calc(100dvh - var(--screen-top, 0px) - var(--screen-bottom, 0px));
      position: fixed;
      top: var(--screen-top, 0px);
      right: 0;
      z-index: var(--mica-z-dialog);
      width: min(var(--width, var(--mica-sheet-width)), 100vw);
      max-width: 100vw;
      display: flex;
      height: var(--room);
      max-height: var(--room);
      margin: 0;
      padding: 0;
      overflow: hidden;
      border: 0;
      background: transparent;
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-sheet:focus {
      outline: none;
    }
    .mica-sheet[data-state="open"] {
      animation: slide-in
        max(var(--mica-duration-medium2), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-decelerate);
    }
    .mica-sheet[data-state="closed"] {
      animation: slide-out
        max(var(--mica-duration-short4), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-accelerate);
    }
    .mica-sheet :global(.mica-sheet-panel) {
      flex: 1;
      /* Clear of a phone's status bar, home bar and, on its side, notch. */
      padding: env(safe-area-inset-top) env(safe-area-inset-right)
        env(safe-area-inset-bottom) 0;
      border-width: 0;
      border-radius: var(--mica-shape-large) 0 0 var(--mica-shape-large);
      background: var(--mica-surface-container-low);
      box-shadow: var(--mica-elevation-1);
    }
    /* The header: a title-large headline 24 from the edge, the close button
       at the end, and no divider, as Material's side sheet. */
    .mica-sheet :global(.mica-sheet-panel > .mica-panel-head) {
      min-height: var(--mica-space-16);
      padding: var(--mica-space-3) var(--mica-space-3) var(--mica-space-3)
        var(--mica-space-6);
      border-bottom-color: transparent;
    }
    .mica-sheet
      :global(.mica-sheet-panel > .mica-panel-head .mica-panel-title) {
      color: var(--mica-on-surface);
      font: var(--mica-type-title-large);
      letter-spacing: var(--mica-tracking-title-large);
    }
    .mica-sheet
      :global(.mica-sheet-panel > .mica-panel-head .mica-panel-close) {
      border-radius: var(--mica-shape-full);
      color: var(--mica-on-surface-variant);
    }
    .mica-sheet
      :global(.mica-sheet-panel > .mica-panel-head .mica-panel-close svg) {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .mica-sheet :global(.mica-sheet-panel > .mica-panel-body.padded) {
      padding: 0 var(--mica-space-6) var(--mica-space-6);
    }
    .mica-sheet :global(.mica-sheet-panel > .mica-panel-foot) {
      padding: var(--mica-space-4) var(--mica-space-6);
      border-top-color: var(--mica-outline-variant);
    }

    /* Phones (below fullscreenBelow): a bottom sheet at its full height,
       the whole screen, sliding up. */
    .mica-sheet.full {
      width: 100vw;
    }
    .mica-sheet.full[data-state="open"] {
      animation-name: slide-up;
    }
    .mica-sheet.full[data-state="closed"] {
      animation-name: slide-down;
    }
    .mica-sheet.full :global(.mica-sheet-panel) {
      border-radius: 0;
      box-shadow: none;
    }
    .mica-sheet.full :global(.mica-sheet-panel > .mica-panel-head) {
      padding-left: var(--mica-space-4);
    }
    .mica-sheet.full :global(.mica-sheet-panel > .mica-panel-body.padded) {
      padding: 0 var(--mica-space-4) var(--mica-space-4);
    }
    .mica-sheet.full :global(.mica-sheet-panel > .mica-panel-foot) {
      padding: var(--mica-space-4);
    }

    /* With bottom, phones get Material's bottom sheet: up to 640 wide, 28px
       top corners, 72px clear above, sliding the whole way without a fade.
       SheetHandle sets --pull (px dragged down) and data-tall. */
    .mica-sheet.bottom {
      --height: calc(var(--room) / 2);
      top: auto;
      bottom: var(--screen-bottom, 0px);
      left: 0;
      flex-direction: column;
      width: 100%;
      max-width: 640px;
      height: auto;
      max-height: calc(var(--height) - min(0px, var(--pull, 0px)));
      margin: 0 auto;
      border-radius: var(--mica-shape-extra-large) var(--mica-shape-extra-large)
        0 0;
      background: var(--mica-surface-container-low);
      box-shadow: var(--mica-elevation-1);
      translate: 0 max(0px, var(--pull, 0px));
      transition:
        max-height var(--mica-duration-medium2) var(--mica-easing-standard),
        translate var(--mica-duration-medium2) var(--mica-easing-standard);
    }
    .mica-sheet.bottom:global([data-tall]) {
      --height: calc(var(--room) - var(--mica-space-16) - var(--mica-space-2));
    }
    .mica-sheet.bottom:global([data-pulled]) {
      transition: none;
    }
    .mica-sheet.bottom[data-state="open"] {
      animation: rise
        max(var(--mica-duration-medium4), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-decelerate);
    }
    .mica-sheet.bottom[data-state="closed"] {
      animation: sink max(var(--mica-duration-short4), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-accelerate) forwards;
    }
    .mica-sheet.bottom :global(.mica-sheet-panel) {
      padding-top: 0;
      border-radius: 0;
      background: none;
      box-shadow: none;
    }

    @keyframes rise {
      from {
        transform: translateY(calc(100% * var(--mica-motion)));
        opacity: var(--mica-motion);
      }
    }
    @keyframes sink {
      to {
        transform: translateY(calc(100% * var(--mica-motion)));
        opacity: var(--mica-motion);
      }
    }
    @keyframes slide-in {
      from {
        transform: translateX(calc(var(--mica-space-6) * var(--mica-motion)));
        opacity: 0;
      }
    }
    @keyframes slide-up {
      from {
        transform: translateY(calc(var(--mica-space-8) * var(--mica-motion)));
        opacity: 0;
      }
    }
    @keyframes slide-out {
      to {
        transform: translateX(calc(var(--mica-space-6) * var(--mica-motion)));
        opacity: 0;
      }
    }
    @keyframes slide-down {
      to {
        transform: translateY(calc(var(--mica-space-8) * var(--mica-motion)));
        opacity: 0;
      }
    }
  }
</style>
