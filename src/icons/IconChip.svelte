<script lang="ts">
  import type { Snippet } from "svelte";
  import { colorShades } from "../foundations/color";
  import Icon from "./Icon.svelte";
  import type { IconName } from "./icons";

  interface Props {
    /** The icon in the middle, from mica's set or one added with addIcons(). */
    icon?: IconName;
    /** A label hue name or any CSS color. The tile is its soft wash, the icon its text shade. Default gray. */
    color?: string;
    /** sm 28px, md 36px (default, list rows), lg 52px (headers and detail pages). */
    size?: "sm" | "md" | "lg";
    /** Name for screen readers. Without it the chip is decoration, as it usually sits next to a name. */
    label?: string;
    /** Drawn in place of an icon: an emoji, a letter or a number. */
    children?: Snippet;
    class?: string;
  }

  let {
    icon,
    color = "gray",
    size = "md",
    label,
    children,
    class: className = "",
  }: Props = $props();

  const shades = $derived(colorShades(color));
  const glyph = { sm: 16, md: 20, lg: 26 } as const;
</script>

<span
  class="mica-icon-chip {size} {className}"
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
  .mica-icon-chip {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: var(--mica-radius-lg);
    background: var(--chip-soft);
    color: var(--chip-text);
    font: var(--mica-weight-semibold) var(--mica-font-size-md) / 1
      var(--mica-font-sans);
  }
  .sm {
    width: 28px;
    height: 28px;
    border-radius: var(--mica-radius-md);
    font-size: var(--mica-font-size-sm);
  }
  .lg {
    width: 52px;
    height: 52px;
    border-radius: var(--mica-radius-xl);
    font-size: var(--mica-font-size-2xl);
  }
</style>
