<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /** Name of the set, for screen readers ("Filters"). */
    label: string;
    /** The chips, and anything else on the row, like a "Clear all" button. */
    children: Snippet;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  };

  let {
    label,
    children,
    onkeydown,
    onfocusin,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  /** Left, Right, Home and End move between the chips' buttons. */
  function move(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
    onkeydown?.(event);
    const stops = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        "button:enabled, a[href]",
      ),
    ];
    const at = stops.indexOf(event.target as HTMLElement);
    const to = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      Home: 0,
      End: stops.length - 1,
    }[event.key];
    if (at < 0 || to === undefined) return;
    event.preventDefault();
    // The keys move within the set, not app shortcuts.
    event.stopPropagation();
    stops[to]?.focus();
  }

  /** Brings a chip reached by keyboard fully into view; a pressed one stays put. */
  function show(event: FocusEvent & { currentTarget: HTMLDivElement }) {
    onfocusin?.(event);
    const stop = event.target as HTMLElement;
    if (stop.matches(":focus-visible"))
      stop.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
</script>

<!-- The keys are its buttons' own. -->
<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  role="group"
  aria-label={label}
  {...rest}
  bind:this={ref}
  class={["mica-chip-set", className]}
  onkeydown={move}
  onfocusin={show}
>
  {@render children()}
</div>

<style>
  @layer mica {
    /* Material 3's chip set: 8px apart, one line that scrolls sideways. The
       padding, taken back by the margin, keeps focus rings and touch targets
       from being cut off at its edge. */
    .mica-chip-set {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
      margin: calc(-1 * var(--mica-space-2));
      padding: var(--mica-space-2);
      overflow-x: auto;
      scroll-padding: var(--mica-space-2);
      scrollbar-width: none;
    }
  }
</style>
