<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** Top: the space switch and the one global "New" (see patterns). */
    header?: Snippet;
    /** Nav sections. Scrolls on its own. */
    children: Snippet;
    /** Bottom: sync state, settings, a running timer. */
    footer?: Snippet;
    /** Name of the landmark. */
    label?: string;
    /**
     * Slides over the page with a scrim instead of sitting beside it. Use it
     * below the `md` breakpoint; bind `open` to show and hide it.
     */
    overlay?: boolean;
    /** Bindable. Only used with `overlay`. */
    open?: boolean;
    class?: string;
  }

  let {
    header,
    children,
    footer,
    label = "Sidebar",
    overlay = false,
    open = $bindable(false),
    class: className = "",
  }: Props = $props();

  let aside: HTMLElement | undefined = $state();

  $effect(() => {
    if (!overlay || !open) return;
    const before = document.activeElement as HTMLElement | null;
    aside?.focus();
    return () => {
      if (before?.isConnected) before.focus();
    };
  });

  function onKey(event: KeyboardEvent) {
    if (overlay && open && event.key === "Escape") {
      event.stopPropagation();
      open = false;
    }
  }
</script>

{#if overlay && open}
  <!-- Escape and the menu button close it too; the scrim is for pointers. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="scrim" onclick={() => (open = false)}></div>
{/if}
<!-- As an overlay the sidebar takes focus itself (tabindex -1, never in the
     tab order) and catches Escape from anything inside it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<aside
  bind:this={aside}
  class="mica-sidebar sidebar {className}"
  class:overlay
  class:open
  aria-label={label}
  tabindex={overlay ? -1 : undefined}
  inert={overlay && !open}
  onkeydown={onKey}
>
  {#if header}<div class="header">{@render header()}</div>{/if}
  <div class="body">{@render children()}</div>
  {#if footer}<div class="footer">{@render footer()}</div>{/if}
</aside>

<style>
  .sidebar {
    display: flex;
    flex: none;
    flex-direction: column;
    width: var(--mica-sidebar-width);
    height: 100%;
    min-height: 0;
    border-right: var(--mica-line-width) solid var(--mica-line);
    background: var(--mica-bg-subtle);
    color: var(--mica-text);
    font: var(--mica-type-body);
    outline: none;
  }
  .overlay {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: var(--mica-z-sidebar);
    max-width: calc(100vw - 48px);
    box-shadow: var(--mica-shadow-lg);
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform var(--mica-duration-slow) var(--mica-ease-in),
      visibility 0s linear var(--mica-duration-slow);
  }
  .overlay.open {
    transform: none;
    visibility: visible;
    transition:
      transform var(--mica-duration-slow) var(--mica-ease-out),
      visibility 0s;
  }
  .scrim {
    position: fixed;
    inset: 0;
    z-index: var(--mica-z-sidebar);
    background: var(--mica-scrim);
  }
  .header,
  .footer {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--mica-space-2);
    padding: var(--mica-space-3) var(--mica-space-2);
  }
  .header {
    padding-top: max(var(--mica-space-3), env(safe-area-inset-top));
  }
  .footer {
    padding-bottom: max(var(--mica-space-3), env(safe-area-inset-bottom));
    border-top: var(--mica-line-width) solid var(--mica-line);
  }
  .body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--mica-space-4);
    min-height: 0;
    padding: var(--mica-space-1) var(--mica-space-2) var(--mica-space-3);
    overflow-y: auto;
  }
</style>
