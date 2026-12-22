<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { provideNav } from "./nav-context";

  interface Props extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children"
  > {
    /** Top: the space switch and the one global "New" (see patterns). A line sets it off from the sections, which scroll under it. */
    header?: Snippet;
    /** Nav sections. Scrolls on its own, fading out above the footer. */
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
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    header,
    children,
    footer,
    label = "Sidebar",
    navLabel,
    overlay = false,
    open = $bindable(false),
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  $effect(() => {
    if (!overlay || !open) return;
    const before = document.activeElement as HTMLElement | null;
    ref?.focus();
    return () => {
      if (before?.isConnected) before.focus();
    };
  });

  provideNav();

  const tabbable =
    'a[href], button:not(:disabled), input:not(:disabled):not([type="hidden"]), select:not(:disabled), textarea:not(:disabled), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

  /** Tab and Shift+Tab wrap inside the open overlay, as in a Dialog or Sheet. */
  function trapTab(event: KeyboardEvent) {
    if (!ref) return;
    const stops = [...ref.querySelectorAll<HTMLElement>(tabbable)].filter(
      (el) => !el.closest("[inert]") && !el.hidden,
    );
    if (stops.length === 0) {
      event.preventDefault();
      ref.focus();
      return;
    }
    const first = stops[0]!;
    const last = stops[stops.length - 1]!;
    const here = document.activeElement;
    if (event.shiftKey && (here === first || here === ref)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (here === last || here === ref)) {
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
  <div class="mica-sidebar-scrim" onclick={() => (open = false)}></div>
{/if}
<!-- As an overlay the sidebar takes focus itself (tabindex -1, never in the
     tab order), keeps Tab inside while open, catches Escape from anything
     inside it and gives focus back where it was when it closes. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<aside
  {...rest}
  bind:this={ref}
  class={["mica-sidebar", className]}
  class:overlay
  class:open
  aria-label={label}
  tabindex={overlay ? -1 : undefined}
  inert={(overlay && !open) || undefined}
  onkeydown={(event) => {
    rest.onkeydown?.(event);
    onKey(event);
  }}
>
  <nav class="mica-sidebar-nav" aria-label={navLabel ?? label}>
    {#if header}<div class="mica-sidebar-header">{@render header()}</div>{/if}
    <div class="mica-sidebar-body">{@render children()}</div>
    {#if footer}<div class="mica-sidebar-footer">{@render footer()}</div>{/if}
  </nav>
</aside>

<style>
  @layer mica {
    /* Material 3's navigation drawer: standard beside the page on surface,
       modal (overlay) on surface-container-low with its open edge rounded
       large, over a scrim. Items sit 12 in from its edges. */
    .mica-sidebar {
      display: flex;
      flex: none;
      flex-direction: column;
      width: var(--mica-sidebar-width);
      height: 100%;
      min-height: 0;
      border-right: var(--mica-line-width) solid var(--mica-sidebar-line);
      background: var(--mica-sidebar-bg);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      outline: none;
    }
    .overlay {
      --mica-sidebar-bg: var(--mica-surface-container-low);
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
      z-index: var(--mica-z-sidebar);
      box-sizing: content-box;
      padding-left: env(safe-area-inset-left);
      max-width: calc(100vw - var(--mica-space-12));
      border-right: 0;
      border-radius: 0 var(--mica-shape-large) var(--mica-shape-large) 0;
      box-shadow: var(--mica-elevation-1);
      /* It slides, or with reduced motion fades. */
      transform: translateX(calc(-100% * var(--mica-motion)));
      opacity: var(--mica-motion);
      visibility: hidden;
      transition:
        transform var(--mica-duration-short4)
          var(--mica-easing-emphasized-accelerate),
        opacity var(--mica-reduced-fade) linear,
        visibility 0s linear
          max(var(--mica-duration-short4), var(--mica-reduced-fade));
    }
    .overlay.open {
      transform: none;
      opacity: 1;
      visibility: visible;
      transition:
        transform var(--mica-duration-medium2)
          var(--mica-easing-emphasized-decelerate),
        opacity var(--mica-reduced-fade) linear,
        visibility 0s;
    }
    .mica-sidebar-nav {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
    }
    .mica-sidebar-scrim {
      position: fixed;
      inset: 0;
      z-index: var(--mica-z-sidebar);
      background: var(--mica-scrim);
    }
    .mica-sidebar-header,
    .mica-sidebar-footer {
      display: flex;
      flex: none;
      flex-direction: column;
      gap: var(--mica-space-2);
      padding: var(--mica-space-3);
    }
    /* A divider under the header, like the footer's above it, so the list
       scrolls up to an edge instead of slipping under the top controls. */
    .mica-sidebar-header {
      padding-top: max(var(--mica-space-3), env(safe-area-inset-top));
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
    }
    .mica-sidebar-footer {
      padding-bottom: max(var(--mica-space-3), env(safe-area-inset-bottom));
      border-top: var(--mica-line-width) solid var(--mica-outline-variant);
    }
    /* When the sections scroll, the last ones fade out above the footer
       instead of being cut at its line. The fade sits over the body's own
       bottom padding, so with nothing to scroll it covers nothing, and the
       last item scrolls fully clear of it. Positioned, so text hidden for
       screen readers scrolls with it instead of scrolling the page. */
    .mica-sidebar-body {
      --fade: var(--mica-space-6);
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--mica-space-2);
      min-height: 0;
      padding: var(--mica-space-3) var(--mica-space-3) var(--fade);
      overflow-y: auto;
      scroll-padding-bottom: var(--fade);
      mask-image: linear-gradient(
        to bottom,
        black calc(100% - var(--fade)),
        transparent
      );
    }
  }
</style>
