<script lang="ts" module>
  /** The words a Dialog says of its own. Pass any of them in `labels`. */
  export interface DialogLabels {
    /** Name of the close button. */
    close: string;
  }
</script>

<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { withLabels } from "../utils/locale";
  import "../utils/visually-hidden.css";
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Button from "../inputs/Button.svelte";
  import Icon from "../icons/Icon.svelte";
  import ModalCore from "./ModalCore.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "onsubmit" | "onclose"
  > {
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
    /**
     * Makes the body and footer one form, so Enter in a field submits it.
     * The page doesn't reload: mica stops the browser's own submit and calls
     * this. Give the main footer button `type="submit"`. The browser checks
     * `required` and other field rules first.
     */
    onsubmit?: (event: SubmitEvent) => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `close`: "Close".
     */
    labels?: Partial<DialogLabels>;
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
    class?: ClassValue;
    /** The floating panel while it is open (null while closed): `bind:ref`. */
    ref?: HTMLDivElement | null;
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
    onsubmit,
    labels,
    headerless = false,
    placement,
    glass = false,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(withLabels({ close: "Close" }, labels));

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const where = $derived(placement ?? (headerless ? "top" : "center"));

  function hide() {
    open = false;
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    onsubmit?.(event);
  }
</script>

<ModalCore
  {...rest}
  bind:open
  bind:ref
  {onclose}
  outside={alert ? "ignore" : "close"}
>
  {#snippet surface({ props })}
    <div
      {...props}
      class={["mica-dialog", size, where, className]}
      class:headerless
      class:glass
      role={alert ? "alertdialog" : "dialog"}
    >
      <svelte:element
        this={onsubmit ? "form" : "div"}
        class="mica-dialog-content"
        onsubmit={onsubmit ? submit : undefined}
      >
        <header
          class="mica-dialog-head"
          class:mica-visually-hidden={headerless}
        >
          <div class="mica-dialog-heading">
            <Dialog.Title>
              {#snippet child({ props })}
                <h2 {...props} class="mica-dialog-title">{title}</h2>
              {/snippet}
            </Dialog.Title>
            {#if description}
              <Dialog.Description>
                {#snippet child({ props })}
                  <p {...props} class="mica-dialog-description">
                    {description}
                  </p>
                {/snippet}
              </Dialog.Description>
            {/if}
          </div>
          {#if !alert && !headerless}
            <Button variant="ghost" label={words.close} onclick={hide}>
              {#snippet icon()}<Icon name="close" size="xl" />{/snippet}
            </Button>
          {/if}
        </header>
        {#if children}
          <div class="mica-dialog-body">{@render children()}</div>
        {/if}
        {#if footer}
          <footer class="mica-dialog-foot">{@render footer()}</footer>
        {/if}
      </svelte:element>
    </div>
  {/snippet}
</ModalCore>

<style>
  @layer mica {
    /* Material 3's dialog: surface-container-high, extra-large corners, 24
       padding, a headline-small title and body-medium supporting text. */
    .mica-dialog {
      /* The screen's height, less an on-screen keyboard (utils/keyboard.ts). */
      --room: calc(100dvh - var(--screen-top, 0px) - var(--screen-bottom, 0px));
      --drop: min(14vh, 120px);
      position: fixed;
      inset: var(--screen-top, 0px) 0 var(--screen-bottom, 0px);
      z-index: var(--mica-z-dialog);
      display: flex;
      width: calc(100vw - 2 * var(--mica-space-4));
      height: fit-content;
      max-width: var(--mica-dialog-md);
      max-height: calc(var(--room) - 2 * var(--mica-space-8));
      margin: auto;
      padding: 0;
      overflow: hidden;
      border: 0;
      border-radius: var(--mica-shape-extra-large);
      background: var(--mica-surface-container-high);
      box-shadow: var(--mica-elevation-3);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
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
    .mica-dialog[data-state="open"] {
      animation: arrive
        max(var(--mica-duration-medium2), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-decelerate);
    }
    .mica-dialog[data-state="closed"] {
      animation: leave
        max(var(--mica-duration-short3), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-accelerate);
    }

    .mica-dialog.top {
      max-height: calc(var(--room) - var(--drop) - var(--mica-space-4));
      margin-top: var(--drop);
    }
    .mica-dialog.glass {
      border: var(--mica-line-width) solid var(--mica-glass-line);
      background: var(--mica-glass);
      -webkit-backdrop-filter: var(--mica-glass-filter);
      backdrop-filter: var(--mica-glass-filter);
    }
    .headerless .mica-dialog-body {
      padding: var(--mica-space-6);
    }

    .mica-dialog-content {
      display: flex;
      margin: 0;
      flex: 1;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }
    .mica-dialog-head {
      display: flex;
      align-items: flex-start;
      gap: var(--mica-space-2);
      padding: var(--mica-space-6) var(--mica-space-4) var(--mica-space-4)
        var(--mica-space-6);
    }
    /* The close button: Material's icon button, its icon 24. */
    .mica-dialog-head :global(.mica-button-icon) {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .mica-dialog-heading {
      flex: 1;
      min-width: 0;
      padding-right: var(--mica-space-2);
    }
    .mica-dialog-title {
      margin: 0;
      color: var(--mica-on-surface);
      font: var(--mica-type-headline-small);
      letter-spacing: var(--mica-tracking-headline-small);
      overflow-wrap: anywhere;
    }
    .mica-dialog-description {
      margin: var(--mica-space-4) 0 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-dialog-body {
      flex: 1;
      min-height: 0;
      overflow: auto;
      padding: 0 var(--mica-space-6) var(--mica-space-4);
    }
    /* Actions: right aligned, 8 apart, 24 from the edges and the content. */
    .mica-dialog-foot {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: var(--mica-space-2);
      padding: var(--mica-space-2) var(--mica-space-6) var(--mica-space-6);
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
  }
</style>
