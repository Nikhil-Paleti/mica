<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import "../utils/visually-hidden.css";
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import Button from "../inputs/Button.svelte";
  import { themeHere } from "../utils/floating";
  import { MODAL_ATTR } from "../utils/modal";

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
    /** Width: sm 400, md 490 (default), lg 720 px. */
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
    /** Called with the new state each time the dialog opens or closes. */
    onopenchange?: (open: boolean) => void;
  }

  let {
    onopenchange,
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

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const where = $derived(placement ?? (headerless ? "top" : "center"));

  let content: HTMLElement | null = $state(null);
  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere();
  });

  function hide() {
    open = false;
  }

  // mica's modal guard (modal.ts) keeps keys pressed in the dialog from the
  // app's shortcuts on document, and so from Bits UI's Escape listener there
  // too; the dialog closes itself on Escape instead.
  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      hide();
    }
  }

  /** Focus starts on the field marked autofocus, otherwise the dialog. */
  function onOpenAutoFocus(event: Event) {
    event.preventDefault();
    const first = content?.querySelector<HTMLElement>("[autofocus]");
    (first ?? content)?.focus();
  }
</script>

<Dialog.Root
  bind:open
  onOpenChangeComplete={(isOpen) => {
    if (!isOpen) onclose?.();
  }}
>
  <Dialog.Portal>
    <Dialog.Overlay>
      {#snippet child({ props })}
        <div {...props} class="scrim" data-theme={theme}></div>
      {/snippet}
    </Dialog.Overlay>
    <Dialog.Content
      bind:ref={content}
      escapeKeydownBehavior="ignore"
      interactOutsideBehavior={alert ? "ignore" : "close"}
      {onOpenAutoFocus}
    >
      {#snippet child({ props })}
        <div
          {...props}
          {...{ [MODAL_ATTR]: "" }}
          class="mica-dialog {size} {where} {className}"
          data-theme={theme}
          class:headerless
          class:glass
          role={alert ? "alertdialog" : "dialog"}
          tabindex="-1"
          onkeydown={(event) => {
            (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(
              event,
            );
            onKey(event);
          }}
        >
          <div class="content">
            <header class="head" class:mica-visually-hidden={headerless}>
              <div class="heading">
                <Dialog.Title>
                  {#snippet child({ props })}
                    <h2 {...props} class="title">{title}</h2>
                  {/snippet}
                </Dialog.Title>
                {#if description}
                  <Dialog.Description>
                    {#snippet child({ props })}
                      <p {...props} class="description">{description}</p>
                    {/snippet}
                  </Dialog.Description>
                {/if}
              </div>
              {#if !alert && !headerless}
                <Button
                  variant="ghost"
                  size="sm"
                  label={closeLabel}
                  onclick={hide}
                >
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

  .mica-dialog {
    position: fixed;
    inset: 0;
    z-index: var(--mica-z-dialog);
    width: calc(100vw - 2 * var(--mica-space-4));
    height: fit-content;
    max-width: var(--mica-dialog-md);
    max-height: calc(100dvh - 2 * var(--mica-space-8));
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-3xl);
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-popover);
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
  .mica-dialog {
    display: flex;
  }
  .mica-dialog[data-state="open"] {
    animation: arrive var(--mica-duration-slow) var(--mica-ease-out);
  }
  .mica-dialog[data-state="closed"] {
    animation: leave var(--mica-duration-base) var(--mica-ease-in);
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
    padding: var(--mica-space-5) var(--mica-space-4) var(--mica-space-2)
      var(--mica-space-5);
  }
  .heading {
    flex: 1;
    min-width: 0;
    padding-top: 2px;
  }
  .title {
    margin: 0;
    font: var(--mica-type-h3);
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
    padding: var(--mica-space-3) var(--mica-space-5) var(--mica-space-5);
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--mica-space-2);
    padding: var(--mica-space-2) var(--mica-space-5) var(--mica-space-5);
  }

  @keyframes arrive {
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
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
