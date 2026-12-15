<script lang="ts">
  import type { ClassValue, SVGAttributes } from "svelte/elements";
  import { iconPath, type IconName } from "./icons";

  type Props = Omit<
    SVGAttributes<SVGSVGElement>,
    "class" | "children" | "name"
  > & {
    name: IconName;
    /** sm 14, md 16 (default), lg 20, xl 24 (the --mica-icon-* tokens), or a size in px. */
    size?: "sm" | "md" | "lg" | "xl" | number;
    /** Name for screen readers when the icon stands alone. Without it the icon is decoration. */
    label?: string;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: SVGSVGElement | null;
  };

  let {
    name,
    size = "md",
    label,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const path = $derived(iconPath(name));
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
  viewBox="0 0 24 24"
  style:width={px}
  style:height={px}
  role={label ? "img" : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : "true"}
  data-icon={name}
>
  {#if path}<path d={path} />{/if}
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
      fill: none;
      stroke: currentColor;
      stroke-width: var(--mica-icon-stroke);
      stroke-linecap: round;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }
  }
</style>
