<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Sheet from "../overlays/Sheet.svelte";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "onclose"
  > {
    /** Open or closed. Bind it: the panel sets it to false when it closes itself. */
    open?: boolean;
    /** Heading; also names the panel for screen readers. */
    title?: string;
    /** Custom header content in place of `title`. Pass `label` with it. */
    header?: Snippet;
    /** Name for screen readers when there is no `title`. */
    label?: string;
    /** Buttons in the header, left of the close button. */
    actions?: Snippet;
    /** Sticky footer, e.g. Save and Cancel. */
    footer?: Snippet;
    children: Snippet;
    /** Padding inside the body. Turn off for edge-to-edge lists. */
    padded?: boolean;
    /** Modal, with a scrim over the page, or not: the page stays usable beside it. */
    modal?: boolean;
    /** Width on wide screens, any CSS length. */
    width?: string;
    /** Below this screen width, in px, it takes the whole screen. */
    fullscreenBelow?: number;
    /** Below that width, a bottom sheet with a drag handle instead of the whole screen. */
    bottom?: boolean;
    /** The panel's element while it is open: `bind:ref`. */
    ref?: HTMLElement | null;
    /** Called after the panel closes, however it closed. */
    onclose?: () => void;
    closeLabel?: string;
    class?: ClassValue;
  }

  let {
    open = $bindable(false),
    ref = $bindable(null),
    closeLabel = "Close",
    class: className,
    ...rest
  }: Props = $props();
</script>

<!-- A Sheet with one word of its own, closeLabel. -->
<Sheet
  {...rest}
  bind:open
  bind:ref
  labels={{ close: closeLabel }}
  class={["mica-side-panel", className]}
/>
