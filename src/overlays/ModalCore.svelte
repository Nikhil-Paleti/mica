<!--
  Internal: the part Dialog and Sheet share. A Bits UI dialog with mica's
  scrim, its Escape handling, its autofocus rule, the modal key guard and the
  theme of the section it opened from. The caller draws the surface: the
  `surface` snippet gets the props to spread on its root element and adds its
  own class, role and labels after them. Other attributes go on the surface
  too, the app's title and description ids after its own. Not exported from
  mica.
-->
<script lang="ts">
  import { Dialog } from "bits-ui";
  import type { Snippet } from "svelte";
  import { createAttachmentKey } from "svelte/attachments";
  import type { HTMLAttributes } from "svelte/elements";
  import { themeHere } from "../utils/floating";
  import { aboveKeyboard } from "../utils/keyboard";
  import { MODAL_ATTR } from "../utils/modal";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "children" | "onclose"
  > {
    /** Open or closed; set to false when the layer closes itself. */
    open?: boolean;
    /** The surface's root element while it is open. */
    ref?: HTMLElement | null;
    /** Modal: a scrim, focus kept inside, the page scroll locked and app shortcuts kept away. */
    modal?: boolean;
    /** What a click outside does. */
    outside?: "close" | "ignore";
    /**
     * Leave Escape alone when something inside the surface already handled
     * it (preventDefault), e.g. a field that clears itself on Escape.
     */
    leaveHandledEscape?: boolean;
    /** Called after the layer closes, however it closed. */
    onclose?: () => void;
    /** Draws the surface. Spread `props` on its root, then add class, role and labels. */
    surface: Snippet<[{ props: Record<string, unknown> }]>;
  }

  let {
    open = $bindable(false),
    ref = $bindable(null),
    modal = true,
    outside = "close",
    leaveHandledEscape = false,
    onclose,
    surface,
    ...rest
  }: Props = $props();

  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere();
  });

  // mica's modal guard (modal.ts) keeps keys pressed in a modal layer from
  // the app's shortcuts on document, and so from Bits UI's Escape listener
  // there too; the layer closes itself on Escape instead.
  function onKey(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    if (leaveHandledEscape && event.defaultPrevented) return;
    event.preventDefault();
    open = false;
  }

  /** Focus starts on the field marked autofocus, otherwise the surface. */
  function onOpenAutoFocus(event: Event) {
    event.preventDefault();
    const first = ref?.querySelector<HTMLElement>("[autofocus]");
    (first ?? ref)?.focus();
  }

  const keyboard = createAttachmentKey();

  /** The surface's own title and description ids, then the app's. */
  const ids = (own: unknown, app: unknown) =>
    own && app && own !== app ? `${own} ${app}` : own;

  function surfaceProps(props: Record<string, unknown>) {
    return {
      ...props,
      "aria-labelledby": ids(props["aria-labelledby"], rest["aria-labelledby"]),
      "aria-describedby": ids(
        props["aria-describedby"],
        rest["aria-describedby"],
      ),
      ...(modal ? { [MODAL_ATTR]: "" } : {}),
      "data-theme": theme,
      [keyboard]: aboveKeyboard,
      tabindex: -1,
      onkeydown: (event: KeyboardEvent) => {
        (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(event);
        onKey(event);
      },
    };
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
          <div
            {...props}
            class="mica-modal-core-scrim"
            data-theme={theme}
          ></div>
        {/snippet}
      </Dialog.Overlay>
    {/if}
    <Dialog.Content
      {...rest as Dialog.ContentProps}
      bind:ref
      escapeKeydownBehavior="ignore"
      interactOutsideBehavior={outside}
      trapFocus={modal}
      preventScroll={modal}
      {onOpenAutoFocus}
    >
      {#snippet child({ props })}
        {@render surface({ props: surfaceProps(props) })}
      {/snippet}
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style>
  @layer mica {
    .mica-modal-core-scrim {
      position: fixed;
      inset: 0;
      z-index: var(--mica-z-dialog);
      background: var(--mica-scrim);
    }
    .mica-modal-core-scrim[data-state="open"] {
      animation: fade max(var(--mica-duration-short4), var(--mica-reduced-fade))
        var(--mica-easing-standard-decelerate);
    }
    .mica-modal-core-scrim[data-state="closed"] {
      animation: fade-out
        max(var(--mica-duration-short3), var(--mica-reduced-fade))
        var(--mica-easing-standard-accelerate);
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    /* Its own name: the same one again would not play a second time. */
    @keyframes fade-out {
      to {
        opacity: 0;
      }
    }
  }
</style>
