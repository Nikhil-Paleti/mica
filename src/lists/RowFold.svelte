<!--
  Internal: a tree row's fold button (TreeRow, ColumnRow), or an empty space
  the same size for a row with no children. Not exported from mica.
-->
<script lang="ts">
  import "../utils/touch-target.css";
  import Icon from "../icons/Icon.svelte";

  interface Props {
    /** Whether the children show; undefined for a row with none. */
    expanded?: boolean;
    /** The button's name ("Sub-tasks of ENG-4"). */
    label: string;
    ontoggle: () => void;
    onkeydown?: (event: KeyboardEvent) => void;
    /** Pull the text after it closer, where the row's gap is wide. */
    tight?: boolean;
  }

  let { expanded, label, ontoggle, onkeydown, tight = false }: Props = $props();
</script>

{#if expanded !== undefined}
  <button
    type="button"
    class="mica-tree-fold mica-touch-target"
    class:tight
    class:unfolded={expanded}
    aria-expanded={expanded}
    aria-label={label}
    onclick={ontoggle}
    {onkeydown}
  >
    <Icon name="chevron-right" size="xl" />
  </button>
{:else}
  <span class="mica-tree-fold leaf" class:tight aria-hidden="true"></span>
{/if}

<style>
  @layer mica {
    /* A 24px icon button: a chevron on-surface-variant with a round state
       layer. */
    .mica-tree-fold {
      position: relative;
      z-index: 1;
      display: inline-grid;
      flex: none;
      place-items: center;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: none;
      color: var(--mica-on-surface-variant);
      cursor: pointer;
    }
    .tight {
      margin-right: calc(-1 * var(--mica-space-2));
    }
    button.mica-tree-fold:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
    }
    button.mica-tree-fold:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    button.mica-tree-fold:focus-visible {
      outline: var(--mica-focus-outline);
    }
    .mica-tree-fold :global(.mica-icon) {
      transition: transform var(--mica-duration-short3)
        var(--mica-easing-standard);
    }
    .unfolded :global(.mica-icon) {
      transform: rotate(90deg);
    }
  }
</style>
