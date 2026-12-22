<script lang="ts" module>
  import type { LabelHue, StateTone } from "../foundations/color";

  export type BadgeColor = LabelHue | StateTone;
</script>

<script lang="ts">
  import "../utils/touch-target.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import Icon from "../icons/Icon.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "color"
  > & {
    /** A label hue, a state (ok, warn, danger, info), or any CSS color (a project's own color). Default gray. */
    color?: BadgeColor | (string & {});
    /** dot (default): a colored dot on a soft fill with normal text. soft: tinted text, no dot. outline: a hairline, for counts and states. */
    variant?: "dot" | "soft" | "outline";
    size?: "sm" | "md";
    /** Set the text in Google Sans Code, for short codes and keys (ENG, OPS, v0.9). */
    mono?: boolean;
    /** Replaces the dot, e.g. a status icon. */
    icon?: Snippet;
    /** Shows an x that calls this. Name it with `removeLabel`. */
    onremove?: () => void;
    removeLabel?: string;
    children: Snippet;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    color = "gray",
    variant = "dot",
    size = "md",
    mono = false,
    icon,
    onremove,
    removeLabel = "Remove",
    children,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const shades = $derived(colorShades(color));
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-badge", variant, size, className]}
  class:mono
  style:--hue={shades.fill}
  style:--hue-soft={shades.soft}
  style:--hue-text={shades.text}
>
  {#if icon}
    <span class="mica-badge-icon" aria-hidden="true">{@render icon()}</span>
  {:else if variant === "dot"}
    <i class="mica-badge-dot" aria-hidden="true"></i>
  {/if}
  <span class="mica-badge-text">{@render children()}</span>
  {#if onremove}
    <button
      type="button"
      class="mica-badge-remove mica-touch-target"
      aria-label={removeLabel}
      onclick={onremove}
    >
      <Icon name="close" size="sm" />
    </button>
  {/if}
</span>

<style>
  @layer mica {
    /* mica's label chip: Material's chip shape (corner small) and label
       type, at 24px (sm 20px) so it fits in a row beside text. */
    .mica-badge {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      height: var(--mica-chip-md);
      padding: 0 var(--mica-space-2);
      border-radius: var(--mica-shape-small);
      background: var(--hue-soft);
      color: var(--mica-on-surface);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      white-space: nowrap;
    }
    .sm {
      gap: var(--mica-space-1);
      height: var(--mica-chip-sm);
      padding: 0 6px;
      font: var(--mica-type-label-small);
      letter-spacing: var(--mica-tracking-label-small);
    }
    .mono {
      font-family: var(--mica-font-mono);
    }
    .soft {
      color: var(--hue-text);
    }
    .outline {
      border: var(--mica-line-width) solid var(--mica-outline);
      background: transparent;
      color: var(--mica-on-surface-variant);
    }
    .mica-badge-dot {
      flex: none;
      width: var(--mica-dot-md);
      height: var(--mica-dot-md);
      border-radius: 50%;
      background: var(--hue);
    }
    .sm .mica-badge-dot {
      width: var(--mica-dot-sm);
      height: var(--mica-dot-sm);
    }
    .mica-badge-icon {
      display: inline-flex;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
    }
    .sm .mica-badge-icon {
      width: var(--mica-icon-sm);
      height: var(--mica-icon-sm);
    }
    .mica-badge-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-badge-text {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mica-badge-remove {
      display: grid;
      place-items: center;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
      margin-right: calc(-1 * var(--mica-space-1));
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: transparent;
      color: var(--mica-on-surface-variant);
      cursor: pointer;
    }
    .mica-badge-remove:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-on-surface);
    }
    .mica-badge-remove:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-badge-remove:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
  }
</style>
