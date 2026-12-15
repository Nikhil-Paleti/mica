<script lang="ts" module>
  /** The words a Sheet says of its own. Pass any of them in `labels`. */
  export interface SheetLabels {
    /** Name of the close button. */
    close: string;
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
    /** The sheet's element while it is open, e.g. to scroll it or find a field in it: `bind:ref`. */
    ref?: HTMLElement | null;
    /** Called after the sheet closes, however it closed. */
    onclose?: () => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `close`: "Close".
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
    ref = $bindable(null),
    onclose,
    labels,
    class: className = "",
    ...rest
  }: Props = $props();

  const words = $derived(withLabels({ close: "Close" }, labels));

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
      class:full={phone.current}
      aria-modal={modal ? "true" : undefined}
      aria-label={title ?? label ?? rest["aria-label"]}
      style:--width={width}
    >
      <Panel
        {title}
        {header}
        {actions}
        {footer}
        {padded}
        closeLabel={words.close}
        label={title ? undefined : label}
        onclose={hide}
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
    /* Wide screens: a full-height panel on the right that slides in. */
    .mica-sheet {
      position: fixed;
      inset: 0 0 0 auto;
      z-index: var(--mica-z-dialog);
      width: min(var(--width, var(--mica-sheet-width)), 100vw);
      max-width: 100vw;
      display: flex;
      height: 100dvh;
      max-height: 100dvh;
      margin: 0;
      padding: 0;
      overflow: hidden;
      border: 0;
      background: transparent;
      color: var(--mica-text);
      font: var(--mica-type-body);
    }
    .mica-sheet:focus {
      outline: none;
    }
    .mica-sheet[data-state="open"] {
      animation: slide-in var(--mica-duration-slow) var(--mica-ease-out);
    }
    .mica-sheet[data-state="closed"] {
      animation: slide-out var(--mica-duration-base) var(--mica-ease-in);
    }
    .mica-sheet :global(.mica-sheet-panel) {
      flex: 1;
      border-width: 0 0 0 var(--mica-line-width);
      border-radius: var(--mica-radius-3xl) 0 0 var(--mica-radius-3xl);
      background: var(--mica-raised);
      box-shadow: var(--mica-shadow-popover);
    }

    /* Phones (below fullscreenBelow): the whole screen, sliding up. */
    .mica-sheet.full {
      inset: 0;
      width: 100vw;
    }
    .mica-sheet.full[data-state="open"] {
      animation-name: slide-up;
    }
    .mica-sheet.full[data-state="closed"] {
      animation-name: slide-down;
    }
    .mica-sheet.full :global(.mica-sheet-panel) {
      border-width: 0;
      border-radius: 0;
      box-shadow: none;
      padding-top: env(safe-area-inset-top);
      padding-bottom: env(safe-area-inset-bottom);
    }

    @keyframes slide-in {
      from {
        transform: translateX(24px);
        opacity: 0;
      }
    }
    @keyframes slide-up {
      from {
        transform: translateY(32px);
        opacity: 0;
      }
    }
    @keyframes slide-out {
      to {
        transform: translateX(24px);
        opacity: 0;
      }
    }
    @keyframes slide-down {
      to {
        transform: translateY(32px);
        opacity: 0;
      }
    }
  }
</style>
