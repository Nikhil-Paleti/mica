<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Panel from "./Panel.svelte";
  import Sheet from "../overlays/Sheet.svelte";
  import { getSplit } from "./split.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "onclose"
  > {
    /** Open or closed. Bind it: the panel sets it to false when it closes itself. */
    open?: boolean;
    /** Heading; also names the panel for screen readers. */
    title?: string;
    /** Custom header content in place of `title`. Pass `label` with it. */
    header?: Snippet;
    /** Name for screen readers when there is no `title`. */
    label?: string;
    /** Buttons in the header, left of the close button. */
    actions?: Snippet;
    /** Sticky footer, e.g. Save and Cancel. */
    footer?: Snippet;
    children: Snippet;
    /** Padding inside the body. Turn off for edge-to-edge lists. */
    padded?: boolean;
    /** As a Sheet (screens narrower than the SplitView's `dockFrom`): modal or not. */
    modal?: boolean;
    /** As a Sheet: its width, any CSS length. Beside the content, the SplitView sets the width. */
    width?: string;
    /** As a Sheet: below this screen width, in px, it takes the whole screen. */
    fullscreenBelow?: number;
    /** As a Sheet: below that width, a bottom sheet with a drag handle instead of the whole screen. */
    bottom?: boolean;
    /** Beside the content: move focus into the panel when it opens. Default true, as a Sheet does. */
    focusOnOpen?: boolean;
    /** The panel's element while it is open: `bind:ref`. */
    ref?: HTMLElement | null;
    /** Called after the panel closes, however it closed. */
    onclose?: () => void;
    closeLabel?: string;
    class?: ClassValue;
  }

  let {
    open = $bindable(false),
    title,
    header,
    label,
    actions,
    footer,
    children,
    padded = true,
    modal = true,
    width,
    fullscreenBelow,
    bottom,
    focusOnOpen = true,
    ref = $bindable(null),
    onclose,
    closeLabel = "Close",
    class: className,
    ...rest
  }: Props = $props();

  const split = getSplit();
  const docked = $derived(split?.docked ?? false);

  // Tell the SplitView there is a panel to make room for.
  $effect(() => {
    if (!split || !open) return;
    untrack(() => split.shown++);
    return () => untrack(() => split.shown--);
  });

  // Beside the content there's no Sheet to report closing, so do it here.
  let wasOpen = untrack(() => open);
  $effect(() => {
    const now = open;
    if (untrack(() => docked) && wasOpen && !now) untrack(() => onclose?.());
    wasOpen = now;
  });

  function hide() {
    open = false;
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) {
      event.preventDefault();
      hide();
    }
  }

  /** Focus moves in when it opens and back to where it was when it closes. */
  function focusIn(node: HTMLElement) {
    const before = document.activeElement as HTMLElement | null;
    if (focusOnOpen) {
      const first = node.querySelector<HTMLElement>("[autofocus]");
      (first ?? node).focus();
    }
    return () => {
      const at = document.activeElement;
      const lost = !at || at === document.body || node.contains(at);
      if (lost && before?.isConnected) before.focus();
    };
  }
</script>

{#if docked}
  {#if open}
    <!-- Escape anywhere in the panel closes it, as in a Sheet. -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      {...rest}
      bind:this={ref}
      class={["mica-side-panel", className]}
      tabindex="-1"
      onkeydown={(event) => {
        rest.onkeydown?.(event);
        onkeydown(event);
      }}
      {@attach focusIn}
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
        element="aside"
        flush
        class="mica-side-panel-panel"
      >
        {@render children()}
      </Panel>
    </div>
  {/if}
{:else}
  <Sheet
    {...rest}
    bind:open
    bind:ref
    {title}
    {header}
    {label}
    {actions}
    {footer}
    {padded}
    {modal}
    {width}
    {fullscreenBelow}
    {bottom}
    {onclose}
    labels={{ close: closeLabel }}
    class={className}
  >
    {@render children()}
  </Sheet>
{/if}

<style>
  @layer mica {
    .mica-side-panel {
      display: flex;
      flex: 1;
      min-width: 0;
      min-height: 0;
      outline: none;
    }
    .mica-side-panel :global(.mica-side-panel-panel) {
      flex: 1;
      background: var(--mica-surface-container-low);
    }
    /* In a SplitView set straight in an app frame: a Panel of its own on
       the frame, rounded and edged like the page beside it. */
    :global(.mica-frame > .mica-split-view)
      .mica-side-panel
      :global(.mica-side-panel-panel) {
      border-width: var(--mica-line-width);
      border-radius: var(--mica-panel-radius);
      background: var(--mica-panel);
    }
  }
</style>
