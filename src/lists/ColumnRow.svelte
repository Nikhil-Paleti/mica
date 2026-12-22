<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";
  import { getColumns, type ListColumn } from "./columns.svelte";
  import RowCore from "./RowCore.svelte";
  import RowFold from "./RowFold.svelte";
  import RowOpen from "./RowOpen.svelte";
  import { treeKey } from "./row";

  type Props = Omit<
    HTMLLiAttributes,
    "class" | "children" | "onclick" | "onkeydown" | "ontoggle"
  > & {
    /**
     * Draws one cell: called for each column shown, with that column. The main
     * column's cell becomes the link or button that opens the row, so give it
     * text; controls in other cells stay pressable.
     */
    cell: Snippet<[ListColumn]>;
    /** Opens the row as a link. */
    href?: string;
    /** Opens the row. With neither href nor onclick the row is static. */
    onclick?: (event: MouseEvent) => void;
    /** Keys pressed while the row's link or button has focus. */
    onkeydown?: (event: KeyboardEvent) => void;
    /** The row the keyboard is on, or one of several picked: a soft accent fill. */
    selected?: boolean;
    /** The row that is open now (in a side panel): the same fill, and `aria-current`. */
    current?: boolean;
    /** A second, quieter line under the main column's text. */
    description?: Snippet;
    /** In a tree: how deep the row sits, 0 for top level. Indents the main column. */
    depth?: number;
    /** In a tree: whether its children show, with a fold button before the main text. Leave out for a row with no children. Bindable. */
    expanded?: boolean;
    /** The fold button's name ("Subtasks of ENG-4"). */
    toggleLabel?: string;
    /** Called when the row folds or unfolds. */
    ontoggle?: (expanded: boolean) => void;
    /** Left arrow on a row that is already folded: move focus to its parent. */
    onparent?: () => void;
    /** Faded, e.g. a finished task in a list of open ones. */
    muted?: boolean;
    size?: "sm" | "md";
    /** Its id in a ListDrag, which makes it draggable there and comes back in `onmove`. */
    dragId?: string;
    /** Classes for the row element. Other attributes (`id`, `style`, `data-*`) pass through to it too. */
    class?: ClassValue;
    /** The row element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLLIElement | null;
  };

  let {
    cell,
    href,
    onclick,
    onkeydown,
    selected = false,
    current = false,
    description,
    depth = 0,
    expanded = $bindable(),
    toggleLabel = "Sub-items",
    ontoggle,
    onparent,
    muted = false,
    size = "md",
    dragId,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const columns = getColumns();
  if (!columns) throw new Error("ColumnRow goes inside a ListColumns.");
  const tree = $derived(depth > 0 || expanded !== undefined);

  function set(next: boolean) {
    expanded = next;
    ontoggle?.(next);
  }

  /** In a tree, as TreeRow: right unfolds, left folds or goes to the parent. */
  function keys(event: KeyboardEvent) {
    onkeydown?.(event);
    if (!tree || event.defaultPrevented) return;
    treeKey(event, { expanded, depth, set, onparent });
  }
</script>

<RowCore
  {...rest}
  bind:ref
  data-drag-id={dragId}
  class={["mica-column-row", size, className]}
  {selected}
  {current}
  {muted}
  interactive={href !== undefined || !!onclick}
  columns={columns.template}
>
  {#each columns.visible as column (column.id)}
    {#if column.id === columns.main}
      <span class="mica-column-row-cell main" class:tree style:--depth={depth}>
        {#if tree}
          <RowFold
            {expanded}
            label={toggleLabel}
            ontoggle={() => set(!expanded)}
            onkeydown={keys}
          />
        {/if}
        <span class="mica-column-row-lines">
          <RowOpen {href} {onclick} onkeydown={keys} {current} {muted}>
            {@render cell(column)}
          </RowOpen>
          {#if description}<span class="mica-column-row-description">
              {@render description()}
            </span>{/if}
        </span>
      </span>
    {:else}
      <span
        class="mica-column-row-cell {column.align ?? 'start'}"
        data-column={column.id}
      >
        {@render cell(column)}
      </span>
    {/if}
  {/each}
</RowCore>

<style>
  @layer mica {
    /* Cells other than the main one sit above its link or button, so controls
       in them work; a press anywhere else in them still opens the row. */
    .mica-column-row-cell {
      position: relative;
      z-index: 1;
      min-width: 0;
      overflow: clip;
      overflow-clip-margin: 4px;
      pointer-events: none;
      color: var(--row-quiet, var(--mica-on-surface-variant));
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* One line, so text too long for its column ends in an ellipsis; what
       sits in it lines up on the middle of the line. */
    .mica-column-row-cell > :global(*) {
      vertical-align: middle;
    }
    .mica-column-row-cell
      :global(
        :is(
          a,
          button,
          input,
          select,
          textarea,
          label,
          [role="button"],
          [role="checkbox"],
          [tabindex]
        )
      ),
    .mica-column-row-description
      :global(
        :is(
          a,
          button,
          input,
          select,
          textarea,
          label,
          [role="button"],
          [role="checkbox"],
          [tabindex]
        )
      ) {
      pointer-events: auto;
    }
    .mica-column-row-cell.center {
      text-align: center;
    }
    .mica-column-row-cell.end {
      text-align: right;
    }
    .mica-column-row-cell.main {
      position: static;
      z-index: auto;
      display: flex;
      align-items: center;
      pointer-events: auto;
      gap: var(--mica-space-1);
      padding: var(--row-space) 0;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
    }
    /* In a tree, children step in under their parent's fold button. */
    .mica-column-row-cell.main.tree {
      padding-left: calc(var(--depth) * var(--mica-tree-indent));
    }
    .mica-column-row-lines {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .mica-column-row-description {
      position: relative;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
      color: var(--row-quiet, var(--mica-on-surface-variant));
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
