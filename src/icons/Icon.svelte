<script lang="ts">
  import type { ClassValue, SVGAttributes } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import { iconData, type IconName } from "./icons";

  type Props = Omit<
    SVGAttributes<SVGSVGElement>,
    "class" | "children" | "name" | "color"
  > & {
    name: IconName;
    /** sm 14, md 16 (default), lg 20, xl 24 (the --mica-icon-* tokens), or a size in px. */
    size?: "sm" | "md" | "lg" | "xl" | number;
    /** Draw the filled glyph, as Material does for the current or selected item: the current nav item, a set flag or star. */
    filled?: boolean;
    /** A label hue, a state (ok, warn, danger, info) or any CSS color. Default the color of the text around it. */
    color?: string;
    /** Name for screen readers when the icon stands alone. Without it the icon is decoration. */
    label?: string;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: SVGSVGElement | null;
  };

  let {
    name,
    size = "md",
    filled = false,
    color,
    label,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const data = $derived(iconData(name));
  // An app's older stroke glyph, on a 24px grid, or a Material glyph.
  const stroke = $derived(typeof data === "string");
  const path = $derived(
    data === undefined || typeof data === "string"
      ? data
      : filled
        ? data.filled
        : data.outline,
  );
  const sizes = {
    sm: "var(--mica-icon-sm)",
    md: "var(--mica-icon-md)",
    lg: "var(--mica-icon-lg)",
    xl: "var(--mica-icon-xl)",
  };
  const px = $derived(typeof size === "number" ? `${size}px` : sizes[size]);
</script>

<svg
  {...rest}
  bind:this={ref}
  class={["mica-icon", className]}
  color={colorValue(color)}
  viewBox={stroke ? "0 0 24 24" : "0 -960 960 960"}
  style:width={px}
  style:height={px}
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : "true"}
  data-icon={name}
  data-filled={filled && !stroke ? "" : undefined}
>
  {#if path}<path class={{ stroke }} d={path} />{/if}
</svg>

<style>
  @layer mica {
    .mica-icon {
      display: inline-block;
      flex: none;
      vertical-align: middle;
      overflow: visible;
    }
    path {
      fill: currentColor;
    }
    path.stroke {
      fill: none;
      stroke: currentColor;
      stroke-width: var(--mica-icon-stroke);
      stroke-linecap: round;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }
  }
</style>
