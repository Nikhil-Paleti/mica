<!--
  Internal: shows a control's shortcut as key caps in a Tooltip, on hover and
  keyboard focus, so the control itself stays plain. `control` draws the
  element with the props it gets: its own, with the tooltip's merged in. In a
  Tooltip of the app's, that one shows alone. Not exported from mica.
-->
<script lang="ts">
  import { mergeProps } from "bits-ui";
  import type { Snippet } from "svelte";
  import Kbd from "../display/Kbd.svelte";
  import Tooltip from "./Tooltip.svelte";

  interface Props {
    /** The shortcut, as `Kbd` takes it. Without it there is no tooltip. */
    keys?: string | string[];
    /** Said before the keys, for a control that shows no text. */
    name?: string;
    disabled?: boolean | null;
    /** The control's own attributes. */
    props: Record<string, unknown>;
    control: Snippet<[Record<string, unknown>]>;
  }

  let { keys, name, disabled, props, control }: Props = $props();
</script>

{#if keys?.length && !("data-tooltip-trigger" in props)}
  <Tooltip
    class="mica-shortcut-tip"
    triggerId={props.id as string | undefined}
    disabled={!!disabled}
  >
    {#snippet content()}{name} <Kbd {keys} />{/snippet}
    {#snippet trigger(tip)}{@render control(mergeProps(tip, props))}{/snippet}
  </Tooltip>
{:else}
  {@render control(props)}
{/if}

<style>
  @layer mica {
    /* Caps tinted from the tooltip's own text color. */
    :global(.mica-shortcut-tip .mica-kbd) {
      box-shadow: none;
      color: inherit;
    }
    :global(.mica-shortcut-tip .mica-kbd .mica-kbd-cap) {
      background: color-mix(in srgb, currentColor 14%, transparent);
      color: inherit;
    }
    /* No keyboard to press it on. */
    @media (hover: none) {
      :global(.mica-shortcut-tip) {
        display: none;
      }
    }
  }
</style>
