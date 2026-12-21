<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> & {
    /** CSS width: "60%", "8rem". Text lines fill their space by default. */
    width?: string;
    /** CSS height. Defaults to one line of small text for `text`. */
    height?: string;
    /** `text` a line of text, `circle` an avatar or icon, `block` a picture or card. */
    shape?: "text" | "circle" | "block";
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    width,
    height,
    shape = "text",
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-skeleton", shape, className]}
  style:width
  style:height
  aria-hidden="true"
></span>

<style>
  @layer mica {
    .mica-skeleton {
      display: block;
      flex: none;
      background: var(--mica-surface-container-highest);
      animation: pulse 1.6s var(--mica-easing-standard) infinite alternate;
    }
    .text {
      width: 100%;
      height: 0.75em;
      border-radius: var(--mica-shape-extra-small);
    }
    .circle {
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
      border-radius: 50%;
    }
    .block {
      width: 100%;
      height: 100%;
      border-radius: var(--mica-shape-medium);
    }
    @keyframes pulse {
      to {
        opacity: 0.55;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .mica-skeleton {
        animation: none;
      }
    }
  }
</style>
