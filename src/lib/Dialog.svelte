<script lang="ts">
  import type { Snippet } from "svelte";
  import Button from "./Button.svelte";
  import "./modal";

  interface Props {
    /** Open or closed. Bind it: the dialog sets it to false when it closes itself. */
    open?: boolean;
    /** Heading; also names the dialog for screen readers. */
    title: string;
    /** One line under the title, read as the dialog's description. */
    description?: string;
    children?: Snippet;
    /** Buttons at the bottom, right aligned. Put the main action last. */
    footer?: Snippet;
    /** Width: sm 400, md 520 (default), lg 720 px. */
    size?: "sm" | "md" | "lg";
    /**
     * A confirmation that needs an answer: role alertdialog, no close button,
     * and a click outside does nothing. Escape still cancels.
     */
    alert?: boolean;
    /** Called after the dialog closes, however it closed. */
    onclose?: () => void;
    closeLabel?: string;
    /**
     * No visible header or close button, for quick-add and the command
     * palette. The title still names the dialog for screen readers, and
     * Escape and a click outside still close it.
     */
    headerless?: boolean;
    /** center (default), or top for quick entry (defaults to top when headerless). */
    placement?: "center" | "top";
    /** Glass surface, for floating tools like the command palette. */
    glass?: boolean;
    class?: string;
  }

  let {
    open = $bindable(false),
    title,
    description,
    children,
    footer,
    size = "md",
    alert = false,
    onclose,
    closeLabel = "Close",
    headerless = false,
    placement,
    glass = false,
    class: className = "",
  }: Props = $props();

  const where = $derived(placement ?? (headerless ? "top" : "center"));

  const uid = $props.id();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;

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
      dialog.showModal();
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

  // Handled on keydown so the browser never sends its own cancel, which
  // some browsers stop letting a page prevent after a second Escape.
  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      hide();
    }
  }

  // The backdrop belongs to the dialog element; the content fills it, so a
  // press that starts and ends on the dialog itself is a press outside.
  function onPointerDown(event: PointerEvent) {
    pressedOutside = event.target === dialog;
  }
  function onClick(event: MouseEvent) {
    if (!alert && pressedOutside && event.target === dialog) hide();
    pressedOutside = false;
  }
</script>

<dialog
  bind:this={dialog}
  class="mica-dialog {size} {where} {className}"
  class:headerless
  class:glass
  role={alert ? "alertdialog" : undefined}
  aria-labelledby={titleId}
  aria-describedby={description ? descriptionId : undefined}
  tabindex="-1"
  data-mica-modal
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
    <div class="content">
      <header class="head" class:sr={headerless}>
        <div class="heading">
          <h2 id={titleId} class="title">{title}</h2>
          {#if description}
            <p id={descriptionId} class="description">{description}</p>
          {/if}
        </div>
        {#if !alert && !headerless}
          <Button variant="ghost" size="sm" label={closeLabel} onclick={hide}>
            {#snippet icon()}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            {/snippet}
          </Button>
        {/if}
      </header>
      {#if children}
        <div class="body">{@render children()}</div>
      {/if}
      {#if footer}
        <footer class="foot">{@render footer()}</footer>
      {/if}
    </div>
  {/if}
</dialog>

<style>
  :global(html:has(dialog.mica-dialog[open])) {
    overflow: hidden;
  }

  .mica-dialog {
    width: calc(100vw - 2 * var(--mica-space-4));
    max-width: var(--mica-dialog-md);
    max-height: calc(100dvh - 2 * var(--mica-space-8));
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-2xl);
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-lg);
    color: var(--mica-text);
    font: var(--mica-type-body);
  }
  .mica-dialog.sm {
    max-width: var(--mica-dialog-sm);
  }
  .mica-dialog.lg {
    max-width: var(--mica-dialog-lg);
  }
  .mica-dialog:focus {
    outline: none;
  }
  .mica-dialog[open] {
    display: flex;
    animation: arrive var(--mica-duration-slow) var(--mica-ease-out);
  }
  .mica-dialog::backdrop {
    background: var(--mica-scrim);
    animation: fade var(--mica-duration-slow) var(--mica-ease-out);
  }

  .mica-dialog.top {
    margin-top: min(14vh, 120px);
  }
  .mica-dialog.glass {
    border-color: var(--mica-glass-line);
    background: var(--mica-glass);
    -webkit-backdrop-filter: var(--mica-glass-filter);
    backdrop-filter: var(--mica-glass-filter);
  }
  .headerless .body {
    padding: var(--mica-space-4) var(--mica-space-5);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }

  .content {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .head {
    display: flex;
    align-items: flex-start;
    gap: var(--mica-space-3);
    padding: var(--mica-space-4) var(--mica-space-4) var(--mica-space-2)
      var(--mica-space-5);
  }
  .heading {
    flex: 1;
    min-width: 0;
    padding-top: 2px;
  }
  .title {
    margin: 0;
    font: var(--mica-type-h4);
    letter-spacing: var(--mica-tracking-tight);
    overflow-wrap: anywhere;
  }
  .description {
    margin: var(--mica-space-1) 0 0;
    font: var(--mica-type-small);
    color: var(--mica-text-2);
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: var(--mica-space-2) var(--mica-space-5) var(--mica-space-4);
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--mica-space-2);
    padding: var(--mica-space-3) var(--mica-space-4);
    border-top: var(--mica-line-width) solid var(--mica-line);
    background: var(--mica-bg-subtle);
  }

  @keyframes arrive {
    from {
      opacity: 0;
      transform: translateY(4px) scale(0.98);
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
