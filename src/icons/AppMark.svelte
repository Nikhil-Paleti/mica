<script lang="ts">
  import { Avatar } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades, colorValue } from "../foundations/color";
  import Icon from "./Icon.svelte";
  import type { IconName } from "./icons";
  import type { LabelHue } from "../foundations/color";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "color"
  > & {
    /** The app's name. Read by screen readers, and its first letter is the fallback mark. */
    name: string;
    /** sm 20, md 28 (default), lg 40 (--mica-icon-lg, --mica-tile-sm, --mica-tile-lg), or a size in px. */
    size?: "sm" | "md" | "lg" | number;
    /** The app's own mark: an SVG drawn with currentColor. Wins over `icon` and `src`. */
    mark?: Snippet;
    /** An icon from mica's set or one added with addIcons(). */
    icon?: IconName;
    /** An image file for the mark. */
    src?: string;
    /** Tile color: a label hue or any CSS color. Default the app accent. */
    color?: LabelHue | (string & {});
    /** Draw the mark without a tile, in the current text color. */
    bare?: boolean;
    /** Hide from screen readers when the name is written next to it. */
    decorative?: boolean;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    name,
    size = "md",
    mark,
    icon,
    src,
    color,
    bare = false,
    decorative = false,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const tokens = {
    sm: "var(--mica-icon-lg)",
    md: "var(--mica-tile-sm)",
    lg: "var(--mica-tile-lg)",
  };
  /** The tokens' default sizes, for the icon drawn inside (60% of the tile). */
  const sizes = { sm: 20, md: 28, lg: 40 };
  const px = $derived(typeof size === "number" ? size : sizes[size]);
  const cssSize = $derived(
    typeof size === "number" ? `${size}px` : tokens[size],
  );
  const letter = $derived(name.trim().charAt(0).toUpperCase());
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-app-mark", className]}
  class:bare
  style:--size={cssSize}
  style:--tile={colorValue(color)}
  style:--tile-on={color ? colorShades(color).on : undefined}
  role={decorative ? undefined : "img"}
  aria-label={decorative ? undefined : name}
  aria-hidden={decorative ? "true" : undefined}
  data-app-mark=""
>
  {#if mark}
    <span class="mica-app-mark-glyph">{@render mark()}</span>
  {:else if icon}
    <Icon name={icon} size={Math.round(px * 0.6)} />
  {:else if src}
    <!-- The letter shows until the image loads, and stays if it fails. -->
    <Avatar.Root>
      {#snippet child({ props })}
        <span {...props} class="mica-app-mark-avatar">
          <Avatar.Image {src} alt="">
            {#snippet child({ props })}<img {...props} alt="" />{/snippet}
          </Avatar.Image>
          <Avatar.Fallback>
            {#snippet child({ props })}
              <span {...props} class="mica-app-mark-letter">{letter}</span>
            {/snippet}
          </Avatar.Fallback>
        </span>
      {/snippet}
    </Avatar.Root>
  {:else}
    <span class="mica-app-mark-letter">{letter}</span>
  {/if}
</span>

<style>
  @layer mica {
    .mica-app-mark {
      --tile: var(--mica-app-accent);
      display: inline-grid;
      place-items: center;
      flex: none;
      width: var(--size);
      height: var(--size);
      border-radius: calc(var(--size) * 0.28);
      background: var(--tile);
      color: var(--tile-on, var(--mica-on-app-accent));
      overflow: hidden;
      user-select: none;
    }
    .bare {
      background: none;
      color: inherit;
      border-radius: 0;
    }
    .mica-app-mark-glyph {
      display: grid;
      place-items: center;
      width: 62%;
      height: 62%;
    }
    .bare .mica-app-mark-glyph {
      width: 100%;
      height: 100%;
    }
    .mica-app-mark-glyph :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-app-mark-avatar {
      display: grid;
      place-items: center;
      width: 100%;
      height: 100%;
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .mica-app-mark-letter {
      font-size: calc(var(--size) * 0.5);
      font-weight: var(--mica-weight-semibold);
      line-height: 1;
    }
  }
</style>
