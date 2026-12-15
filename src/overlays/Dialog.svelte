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
            <Button
              variant="ghost"
              size="sm"
              label={words.close}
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
    .headerless .mica-dialog-body {
      padding: var(--mica-space-4) var(--mica-space-5);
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
      gap: var(--mica-space-3);
      padding: var(--mica-space-5) var(--mica-space-4) var(--mica-space-2)
        var(--mica-space-5);
    }
    .mica-dialog-heading {
      flex: 1;
      min-width: 0;
      padding-top: 2px;
    }
    .mica-dialog-title {
      margin: 0;
      font: var(--mica-type-h3);
      letter-spacing: var(--mica-tracking-tight);
      overflow-wrap: anywhere;
    }
    .mica-dialog-description {
      margin: var(--mica-space-1) 0 0;
      font: var(--mica-type-small);
      color: var(--mica-text-2);
    }
    .mica-dialog-body {
      flex: 1;
      min-height: 0;
      overflow: auto;
      padding: var(--mica-space-3) var(--mica-space-5) var(--mica-space-5);
    }
    .mica-dialog-foot {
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
  }
</style>
