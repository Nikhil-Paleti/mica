<script lang="ts">
  import type { Snippet } from "svelte";
  import { provideNav } from "./nav-context";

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
     * Name of the nav landmark that holds the header, sections and footer.
     * NavSections inside are named groups in it. Default `label`.
     */
    navLabel?: string;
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
    navLabel,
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

  provideNav();

  const tabbable =
    'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

  /** Tab and Shift+Tab wrap inside the open overlay, as in a Dialog or Sheet. */
  function trapTab(event: KeyboardEvent) {
    if (!aside) return;
    const stops = [...aside.querySelectorAll<HTMLElement>(tabbable)].filter(
      (el) => !el.closest("[inert]") && !el.hidden,
    );
    if (stops.length === 0) {
      event.preventDefault();
      aside.focus();
      return;
    }
    const first = stops[0]!;
    const last = stops[stops.length - 1]!;
    const here = document.activeElement;
    if (event.shiftKey && (here === first || here === aside)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (here === last || here === aside)) {
      event.preventDefault();
      first.focus();
    }
  }

  function onKey(event: KeyboardEvent) {
    if (!overlay || !open) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      open = false;
    } else if (event.key === "Tab") {
      trapTab(event);
    }
  }
</script>

{#if overlay && open}
  <!-- Escape and the menu button close it too; the scrim is for pointers. -->
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="scrim" onclick={() => (open = false)}></div>
{/if}
<!-- As an overlay the sidebar takes focus itself (tabindex -1, never in the
     tab order), keeps Tab inside while open, catches Escape from anything
     inside it and gives focus back where it was when it closes. -->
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
  <nav class="nav" aria-label={navLabel ?? label}>
    {#if header}<div class="header">{@render header()}</div>{/if}
    <div class="body">{@render children()}</div>
    {#if footer}<div class="footer">{@render footer()}</div>{/if}
  </nav>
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
    box-shadow: var(--mica-shadow-popover);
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
  .nav {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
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
