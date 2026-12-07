<script lang="ts">
  import type { Snippet } from "svelte";
  import Panel from "./Panel.svelte";
  import "./modal";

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
    /** Called after the sheet closes, however it closed. */
    onclose?: () => void;
    closeLabel?: string;
    class?: string;
  }

  let {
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
    onclose,
    closeLabel = "Close",
    class: className = "",
  }: Props = $props();

  let dialog: HTMLDialogElement | undefined = $state();
  let returnTo: HTMLElement | null = null;
  let pressedOutside = false;

  $effect(() => {
    if (!dialog) return;
    if (open && !dialog.open) {
      returnTo =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      if (modal) dialog.showModal();
      else dialog.show();
      const first = dialog.querySelector<HTMLElement>("[autofocus]");
      (first ?? dialog).focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  });

  function hide() {
    open = false;
  }

  function onClosed() {
    open = false;
    if (returnTo?.isConnected) returnTo.focus();
    returnTo = null;
    onclose?.();
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      hide();
    }
  }

  // The scrim belongs to the dialog element and the panel fills only part of
  // it, so a press that starts and ends on the dialog itself is outside.
  function onPointerDown(event: PointerEvent) {
    pressedOutside = event.target === dialog;
  }
  function onClick(event: MouseEvent) {
    if (modal && pressedOutside && event.target === dialog) hide();
    pressedOutside = false;
  }
</script>

<dialog
  bind:this={dialog}
  class="mica-sheet {className}"
  class:modal
  aria-label={title ?? label}
  tabindex="-1"
  data-mica-modal={modal ? "" : undefined}
  style:--width={width}
  onkeydown={onKey}
  oncancel={(event) => {
    event.preventDefault();
    hide();
  }}
  onclose={onClosed}
  onpointerdown={onPointerDown}
  onclick={onClick}
>
  {#if open}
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
  {/if}
</dialog>

<style>
  :global(html:has(dialog.mica-sheet.modal[open])) {
    overflow: hidden;
  }

  /* Wide screens: a full-height panel on the right that slides in. */
  .mica-sheet {
    position: fixed;
    inset: 0 0 0 auto;
    z-index: var(--mica-z-dialog);
    width: min(var(--width, var(--mica-sheet-width)), 100vw);
    max-width: 100vw;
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
  .mica-sheet[open] {
    display: flex;
    animation: slide-in var(--mica-duration-slow) var(--mica-ease-out);
  }
  .mica-sheet::backdrop {
    background: var(--mica-scrim);
    animation: fade var(--mica-duration-slow) var(--mica-ease-out);
  }
  .mica-sheet :global(.mica-sheet-panel) {
    flex: 1;
    border-width: 0 0 0 var(--mica-line-width);
    border-radius: var(--mica-radius-xl) 0 0 var(--mica-radius-xl);
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-lg);
  }

  /* Phones: the whole screen, sliding up. */
  @media (max-width: 639px) {
    .mica-sheet {
      inset: 0;
      width: 100vw;
    }
    .mica-sheet[open] {
      animation-name: slide-up;
    }
    .mica-sheet :global(.mica-sheet-panel) {
      border-width: 0;
      border-radius: 0;
      box-shadow: none;
      padding-top: env(safe-area-inset-top);
      padding-bottom: env(safe-area-inset-bottom);
    }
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
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
