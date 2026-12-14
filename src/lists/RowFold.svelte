<!--
  Internal: a tree row's fold button (TreeRow, ColumnRow), or an empty space
  the same size for a row with no children. Not exported from mica.
-->
<script lang="ts">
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
    class="mica-tree-fold fold"
    class:tight
    class:unfolded={expanded}
    aria-expanded={expanded}
    aria-label={label}
    onclick={ontoggle}
    {onkeydown}
  >
    <Icon name="chevron-right" size="sm" />
  </button>
{:else}
  <span class="mica-tree-fold fold leaf" class:tight aria-hidden="true"></span>
{/if}

<style>
  .fold {
    position: relative;
    z-index: 1;
    display: inline-grid;
    flex: none;
    place-items: center;
    width: 20px;
    height: 20px;
    padding: 0;
    border: 0;
    border-radius: var(--mica-radius-xs);
    background: none;
    color: var(--mica-text-3);
    cursor: pointer;
  }
  .tight {
    margin-right: calc(-1 * var(--mica-space-1));
  }
  button.fold:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  button.fold:focus-visible {
    outline: var(--mica-focus-outline);
  }
  .fold :global(.mica-icon) {
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
  .unfolded :global(.mica-icon) {
    transform: rotate(90deg);
  }
</style>
