<script lang="ts" module>
  /** The words a ConfirmDialog says of its own. Pass any of them in `labels`. */
  export interface ConfirmDialogLabels {
    /** The button that backs out. */
    cancel: string;
  }
</script>

<script lang="ts">
  import { withLabels } from "../utils/locale";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Button from "../inputs/Button.svelte";
  import Dialog from "./Dialog.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "onclose" | "onsubmit"
  > {
    /** Open or closed. Bind it: the dialog closes itself on Cancel, Escape and after `onconfirm`. */
    open?: boolean;
    /** The question, naming the thing: "Delete Garden?". */
    title: string;
    /** One line on what is lost: "Its 12 tasks are deleted too." */
    description?: string;
    /** The confirm button, repeating the verb: "Delete space". */
    confirm: string;
    /**
     * Runs on confirm. While a promise it returns is pending the button shows
     * `loading` and the dialog stays open; it closes once the promise
     * resolves. A rejected promise keeps the dialog open, so the app can
     * show what went wrong.
     */
    onconfirm: () => unknown;
    /** danger (default) for something that destroys, primary for anything else. */
    tone?: "danger" | "primary";
    /** More than one line: a list of what goes, or a field to type the name into. */
    children?: Snippet;
    /** Blocks the confirm button, e.g. until the name is typed. */
    disabled?: boolean;
    /** Called after the dialog closes, however it closed. */
    onclose?: () => void;
    /** Called with the new state each time the dialog opens or closes. */
    onopenchange?: (open: boolean) => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `cancel`: "Cancel".
     */
    labels?: Partial<ConfirmDialogLabels>;
    class?: ClassValue;
    /** The floating panel while it is open (null while closed): `bind:ref`. */
    ref?: HTMLDivElement | null;
  }

  let {
    open = $bindable(false),
    title,
    description,
    confirm,
    onconfirm,
    tone = "danger",
    children,
    disabled = false,
    onclose,
    onopenchange,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(withLabels({ cancel: "Cancel" }, labels));

  let busy = $state(false);

  async function run() {
    if (busy) return;
    const result = onconfirm();
    if (!(result instanceof Promise)) {
      open = false;
      return;
    }
    busy = true;
    try {
      await result;
      open = false;
    } catch {
      // Stays open: the app says what went wrong.
    } finally {
      busy = false;
    }
  }
</script>

<Dialog
  {...rest}
  bind:open
  bind:ref
  alert
  size="sm"
  {title}
  {description}
  {onclose}
  {onopenchange}
  class={["mica-confirm-dialog", className]}
>
  {#if children}{@render children()}{/if}
  {#snippet footer()}
    <!-- svelte-ignore a11y_autofocus -->
    <Button
      variant="ghost"
      autofocus
      disabled={busy}
      onclick={() => (open = false)}
    >
      {words.cancel}
    </Button>
    <Button variant={tone} loading={busy} {disabled} onclick={run}>
      {confirm}
    </Button>
  {/snippet}
</Dialog>
