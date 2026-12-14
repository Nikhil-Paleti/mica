<script lang="ts">
  import type { Snippet } from "svelte";
  import ListRow from "./ListRow.svelte";

  type Props = {
    [key: `data-${string}`]: string | number | boolean | null | undefined;
  } & {
    /** The row's main text, as in ListRow. */
    children: Snippet;
    /** How deep the row sits: 0 for top level, 1 for its children, and so on. */
    depth?: number;
    /** Whether its children show. Leave out for a row with no children. Bindable. */
    expanded?: boolean;
    /** The fold button's name ("Sub-tasks of WRK-4"). */
    toggleLabel?: string;
    /** Left arrow on a row that is already folded: move focus to its parent. */
    onparent?: () => void;
    /** Called when the row folds or unfolds. */
    ontoggle?: (expanded: boolean) => void;
    href?: string;
    onclick?: (event: MouseEvent) => void;
    selected?: boolean;
    current?: boolean;
    leading?: Snippet;
    end?: Snippet;
    description?: Snippet;
    muted?: boolean;
    size?: "sm" | "md";
    class?: string;
    id?: string;
  };

  let {
    children,
    depth = 0,
    expanded = $bindable(),
    toggleLabel = "Sub-items",
    onparent,
    ontoggle,
    leading,
    class: className = "",
    ...row
  }: Props = $props();

  function set(next: boolean) {
    expanded = next;
    ontoggle?.(next);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (event.key === "ArrowRight" && expanded === false) set(true);
    else if (event.key === "ArrowLeft" && expanded === true) set(false);
    else if (event.key === "ArrowLeft" && depth > 0 && onparent) onparent();
    else return;
    event.preventDefault();
  }
</script>

{#snippet lead()}
  {#if expanded !== undefined}
    <button
      type="button"
      class="mica-tree-fold"
      class:unfolded={expanded}
      aria-expanded={expanded}
      aria-label={toggleLabel}
      onclick={() => set(!expanded)}
      {onkeydown}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M6 4l4 4-4 4" />
      </svg>
    </button>
  {:else}
    <span class="mica-tree-fold leaf" aria-hidden="true"></span>
  {/if}
  {@render leading?.()}
{/snippet}

<ListRow
  {...row}
  class="mica-tree-row {depth > 0 ? 'mica-tree-child' : ''} {className}"
  style="--depth: {depth}"
  leading={lead}
  {onkeydown}
>
  {@render children()}
</ListRow>

<style>
  /* The row is ListRow's element, so these reach into it by class. */
  :global(li.list-row.mica-tree-row) {
    --step: 22px;
    --start: 10px;
    padding-left: calc(var(--start) + var(--depth) * var(--step));
  }
  /* The guide: a line down from the parent's fold button, with an elbow
     into this row. Top-level rows have none. */
  :global(li.list-row.mica-tree-child)::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(var(--start) + (var(--depth) - 1) * var(--step) + 9.5px);
    width: 12px;
    border-left: var(--mica-line-width) solid var(--mica-line-strong);
    background: linear-gradient(
        var(--mica-line-strong),
        var(--mica-line-strong)
      )
      left 50% / 100% var(--mica-line-width) no-repeat;
    pointer-events: none;
  }
  .mica-tree-fold {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: 20px;
    height: 20px;
    margin-right: calc(-1 * var(--mica-space-1));
    padding: 0;
    border: 0;
    border-radius: var(--mica-radius-xs);
    background: none;
    color: var(--mica-text-3);
    cursor: pointer;
  }
  button.mica-tree-fold:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .mica-tree-fold svg {
    width: var(--mica-icon-sm);
    height: var(--mica-icon-sm);
    fill: none;
    stroke: currentColor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: var(--mica-icon-stroke);
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
  .unfolded svg {
    transform: rotate(90deg);
  }
</style>
