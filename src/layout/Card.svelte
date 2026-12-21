<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";

  interface Props extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "onclick" | "onkeydown" | "color"
  > {
    /** What's on the card. Buttons, links and fields in it stay pressable on their own. */
    children: Snippet;
    /** Opens the card as a link: a press anywhere on it follows the link. */
    href?: string;
    /** Opens the card: a press anywhere on it, or Enter or Space on its focus, calls this. */
    onclick?: (event: MouseEvent) => void;
    /** Keys pressed while the card has focus. */
    onkeydown?: (event: KeyboardEvent) => void;
    /** The card's name for screen readers when it opens, usually the thing's name ("Documentation"). Needed with href or onclick. */
    label?: string;
    /** The card that is open now or picked: a ring and soft wash in its `color`, and `aria-current` on the card's button or link. */
    selected?: boolean;
    /** A label hue, a state or any CSS color for the selected ring and wash, e.g. the thing's own hue. Default the app accent. */
    color?: string;
    /** Faded, for done or finished work that stays in view, such as a done task on a canvas. Its ring still shows when selected. */
    muted?: boolean;
    /** sm: 12px inside, for phones and dense grids. md (default): 16px. */
    size?: "sm" | "md";
    /** li in a list of cards, article for a card that stands on its own. */
    element?: "div" | "li" | "article";
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    children,
    href,
    onclick,
    onkeydown,
    label,
    selected = false,
    color,
    muted = false,
    size = "md",
    element = "div",
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const interactive = $derived(href !== undefined || !!onclick);
  const shades = $derived(color ? colorShades(color) : undefined);
</script>

<svelte:element
  this={element}
  {...rest}
  bind:this={ref}
  class={["mica-card", size, className]}
  class:interactive
  class:selected
  class:muted
  style:--card-ring={shades?.fill}
  style:--card-wash={shades?.soft}
>
  {#if href !== undefined}
    <a
      class="mica-card-open"
      {href}
      {onclick}
      {onkeydown}
      aria-label={label}
      aria-current={selected || undefined}
    ></a>
  {:else if onclick}
    <button
      type="button"
      class="mica-card-open"
      {onclick}
      {onkeydown}
      aria-label={label}
      aria-current={selected || undefined}
    ></button>
  {/if}
  {@render children()}
</svelte:element>

<style>
  @layer mica {
    .mica-card {
      --ring: var(--card-ring, var(--mica-app-accent));
      --wash: var(--card-wash, var(--mica-app-accent-soft));
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-3);
      min-width: 0;
      padding: var(--mica-space-4);
      border: var(--mica-line-width) solid var(--mica-line);
      border-radius: var(--mica-radius-xl);
      background: var(--mica-surface);
      box-shadow: var(--mica-shadow-mini);
      color: var(--mica-text);
      font: var(--mica-type-body);
      text-align: left;
      list-style: none;
      transition:
        border-color var(--mica-duration-fast) var(--mica-ease),
        box-shadow var(--mica-duration-fast) var(--mica-ease);
    }
    .sm {
      gap: 10px;
      padding: var(--mica-space-3);
    }
    /* Lift: a stronger line and the deeper card shadow. */
    .interactive:hover {
      border-color: var(--mica-line-strong);
      box-shadow: var(--mica-shadow-card);
    }
    .interactive:has(> .mica-card-open:active) {
      box-shadow: var(--mica-shadow-mini);
      transform: translateY(0.5px);
    }
    .selected,
    .selected.interactive:hover {
      border-color: var(--ring);
      background:
        linear-gradient(var(--wash), var(--wash)), var(--mica-surface);
      box-shadow:
        0 0 0 1px var(--ring),
        var(--mica-shadow-card);
    }
    /* Done work: what's on it fades, and the card sits flat on the page;
       its ring still shows when selected. */
    .muted:not(.selected) {
      background: var(--mica-bg-subtle);
      box-shadow: none;
    }
    .muted > :global(:not(.mica-card-open)) {
      opacity: var(--mica-muted-opacity);
    }
    /* The link or button covers the whole card, under what's drawn on it;
       controls on the card sit above it and keep their own presses. */
    .mica-card-open {
      position: absolute;
      inset: 0;
      z-index: 1;
      padding: 0;
      border: 0;
      border-radius: inherit;
      background: none;
      cursor: pointer;
      outline: none;
    }
    .mica-card-open:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-card
      :global(
        :is(a, button, input, select, textarea, label, [tabindex]):not(
          .mica-card-open
        )
      ) {
      position: relative;
      z-index: 2;
    }
    @media (prefers-reduced-motion: reduce) {
      .mica-card {
        transition: none;
      }
      .interactive:has(> .mica-card-open:active) {
        transform: none;
      }
    }
  }
</style>
