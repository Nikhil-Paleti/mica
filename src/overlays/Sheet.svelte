<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { breakpoints } from "../foundations/breakpoints";
  import { themeHere } from "../utils/floating";
  import { MODAL_ATTR } from "../utils/modal";
  import Panel from "../layout/Panel.svelte";

  interface Props {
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
    closeLabel?: string;
    class?: string;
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
    closeLabel = "Close",
    class: className = "",
  }: Props = $props();

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const phone = $derived(
    new MediaQuery(`(width < ${fullscreenBelow}px)`, false),
  );
  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere();
  });

  function hide() {
    open = false;
  }

  // mica's modal guard keeps keys pressed in a modal sheet from the app's
  // shortcuts on document, and so from Bits UI's Escape listener there too;
  // the sheet closes itself on Escape instead.
  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      hide();
    }
  }

  /** Focus starts on the field marked autofocus, otherwise the sheet. */
  function onOpenAutoFocus(event: Event) {
    event.preventDefault();
    const first = ref?.querySelector<HTMLElement>("[autofocus]");
    (first ?? ref)?.focus();
  }
</script>

<Dialog.Root
  bind:open
  onOpenChangeComplete={(isOpen) => {
    if (!isOpen) onclose?.();
  }}
>
  <Dialog.Portal>
    {#if modal}
      <Dialog.Overlay>
        {#snippet child({ props })}
          <div {...props} class="scrim" data-theme={theme}></div>
        {/snippet}
      </Dialog.Overlay>
    {/if}
    <Dialog.Content
      bind:ref
      escapeKeydownBehavior="ignore"
      interactOutsideBehavior={modal ? "close" : "ignore"}
      trapFocus={modal}
      preventScroll={modal}
      {onOpenAutoFocus}
    >
      {#snippet child({ props })}
        <div
          {...props}
          {...modal ? { [MODAL_ATTR]: "" } : {}}
          class="mica-sheet {className}"
          class:modal
          class:full={phone.current}
          aria-modal={modal ? "true" : undefined}
          aria-label={title ?? label}
          aria-labelledby={undefined}
          aria-describedby={undefined}
          data-theme={theme}
          tabindex="-1"
          style:--width={width}
          onkeydown={(event) => {
            (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(
              event,
            );
            onKey(event);
          }}
        >
          <Panel
            {title}
            {header}
            {actions}
            {footer}
            {padded}
            {closeLabel}
            label={title ? undefined : label}
            onclose={hide}
            element="div"
            class="mica-sheet-panel"
          >
            {@render children()}
          </Panel>
        </div>
      {/snippet}
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style>
  .scrim {
    position: fixed;
    inset: 0;
    z-index: var(--mica-z-dialog);
    background: var(--mica-scrim);
  }
  .scrim[data-state="open"] {
    animation: fade var(--mica-duration-slow) var(--mica-ease-out);
  }
  .scrim[data-state="closed"] {
    animation: fade var(--mica-duration-base) var(--mica-ease-in) reverse;
  }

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
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
