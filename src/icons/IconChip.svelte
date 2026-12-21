<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import Icon from "./Icon.svelte";
  import type { IconName } from "./icons";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "color"
  > & {
    /** The icon in the middle, from mica's set or one added with addIcons(). */
    icon?: IconName;
    /** A label hue name or any CSS color. The tile is its soft wash, the icon its text shade. Default gray. */
    color?: string;
    /** xs 20px (menus and nav rows), sm 28px, md 36px (default, list rows), lg 52px (headers and detail pages): --mica-tile-xs, -sm, -md and -xl. */
    size?: "xs" | "sm" | "md" | "lg";
    /** Name for screen readers. Without it the chip is decoration, as it usually sits next to a name. */
    label?: string;
    /** Drawn in place of an icon: an emoji, a letter or a number. */
    children?: Snippet;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    icon,
    color = "gray",
    size = "md",
    label,
    children,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const shades = $derived(colorShades(color));
  const glyph = { xs: "sm", sm: "md", md: "lg", lg: "xl" } as const;
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-icon-chip", size, className]}
  style:--chip-soft={shades.soft}
  style:--chip-text={shades.text}
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : "true"}
>
  {#if icon}
    <Icon name={icon} size={glyph[size]} />
  {:else if children}
    {@render children()}
  {/if}
</span>

<style>
  @layer mica {
    .mica-icon-chip {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: var(--mica-tile-md);
      height: var(--mica-tile-md);
      border-radius: var(--mica-shape-medium);
      background: var(--chip-soft);
      color: var(--chip-text);
      font: var(--mica-weight-semibold) var(--mica-font-size-md) / 1
        var(--mica-font-sans);
    }
    .xs {
      width: var(--mica-tile-xs);
      height: var(--mica-tile-xs);
      border-radius: var(--mica-shape-extra-small);
      font-size: var(--mica-font-size-xs);
    }
    .sm {
      width: var(--mica-tile-sm);
      height: var(--mica-tile-sm);
      border-radius: var(--mica-shape-small);
      font-size: var(--mica-font-size-sm);
    }
    .lg {
      width: var(--mica-tile-xl);
      height: var(--mica-tile-xl);
      border-radius: var(--mica-shape-medium);
      font-size: var(--mica-font-size-2xl);
    }
  }
</style>
