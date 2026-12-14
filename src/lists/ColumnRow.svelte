<script lang="ts">
  import type { Snippet } from "svelte";
  import { getColumns, type ListColumn } from "./columns.svelte";

  type DataAttributes = {
    [key: `data-${string}`]: string | number | boolean | null | undefined;
  };

  type Props = DataAttributes & {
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
    /** The row that is open now (in a side panel): a bar on the left and `aria-current`. */
    current?: boolean;
    /** A second, quieter line under the main column's text. */
    description?: Snippet;
    /** In a tree: how deep the row sits, 0 for top level. Indents the main column. */
    depth?: number;
    /** In a tree: whether its children show, with a fold button before the main text. Leave out for a row with no children. Bindable. */
    expanded?: boolean;
    /** The fold button's name ("Subtasks of WRK-4"). */
    toggleLabel?: string;
    /** Called when the row folds or unfolds. */
    ontoggle?: (expanded: boolean) => void;
    /** Left arrow on a row that is already folded: move focus to its parent. */
    onparent?: () => void;
    /** Faded, e.g. a finished task in a list of open ones. */
    muted?: boolean;
    size?: "sm" | "md";
    /** Classes for the row element. `data-*` attributes pass through to it too. */
    class?: string;
    style?: string;
    id?: string;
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
    class: className = "",
    style,
    id,
    ...data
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
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (event.key === "ArrowRight" && expanded === false) set(true);
    else if (event.key === "ArrowLeft" && expanded === true) set(false);
    else if (event.key === "ArrowLeft" && depth > 0 && onparent) onparent();
    else return;
    event.preventDefault();
  }
</script>

<li
  {...data}
  {id}
  {style}
  class="mica-column-row column-row {size} {className}"
  class:selected
  class:current
  class:muted
  class:interactive={href !== undefined || !!onclick}
  style:--row-columns={columns.template}
>
  {#each columns.visible as column (column.id)}
    {#if column.id === columns.main}
      <span class="cell main" class:tree style:--depth={depth}>
        {#if tree}
          {#if expanded !== undefined}
            <button
              type="button"
              class="fold"
              class:unfolded={expanded}
              aria-expanded={expanded}
              aria-label={toggleLabel}
              onclick={() => set(!expanded)}
              onkeydown={keys}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6 4l4 4-4 4" />
              </svg>
            </button>
          {:else}
            <span class="fold leaf" aria-hidden="true"></span>
          {/if}
        {/if}
        <span class="lines">
          {#if href !== undefined}
            <a
              class="text open"
              {href}
              {onclick}
              onkeydown={keys}
              aria-current={current || undefined}
            >
              {@render cell(column)}
            </a>
          {:else if onclick}
            <button
              type="button"
              class="text open"
              {onclick}
              onkeydown={keys}
              aria-current={current || undefined}
            >
              {@render cell(column)}
            </button>
          {:else}
            <span class="text">{@render cell(column)}</span>
          {/if}
          {#if description}<span class="description">
              {@render description()}
            </span>{/if}
        </span>
      </span>
    {:else}
      <span class="cell {column.align ?? 'start'}" data-column={column.id}>
        {@render cell(column)}
      </span>
    {/if}
  {/each}
</li>

<style>
  .column-row {
    position: relative;
    display: grid;
    grid-template-columns: var(--row-columns);
    column-gap: var(--mica-column-gap, var(--column-gap, var(--mica-space-3)));
    align-items: center;
    min-height: var(--mica-row);
    padding: 0 var(--mica-space-4);
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    color: var(--mica-text);
    font: var(--mica-type-body);
  }
  .sm {
    min-height: var(--mica-row-sm);
  }
  .interactive:hover {
    background: var(--mica-hover);
  }
  .selected,
  .current,
  .selected.interactive:hover,
  .current.interactive:hover {
    background: var(--mica-app-accent-soft);
  }
  .current::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: var(--mica-line-width-strong);
    background: var(--mica-app-accent);
  }
  .muted .text {
    color: var(--mica-text-3);
  }
  /* Cells other than the main one sit above its link or button, so controls
     in them work; a press anywhere else in them still opens the row. */
  .cell {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
    overflow: clip;
    overflow-clip-margin: 4px;
    pointer-events: none;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    white-space: nowrap;
  }
  .cell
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
  .description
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
  .cell.center {
    justify-content: center;
  }
  .cell.end {
    justify-content: flex-end;
  }
  .cell.main {
    position: static;
    z-index: auto;
    pointer-events: auto;
    gap: var(--mica-space-1);
    padding: 7px 0;
    color: inherit;
    font: inherit;
  }
  /* In a tree, children step in under their parent's fold button. */
  .cell.main.tree {
    padding-left: calc(var(--depth) * 22px);
  }
  .lines {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .description {
    position: relative;
    z-index: 1;
    pointer-events: none;
    overflow: hidden;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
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
  button.fold:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  button.fold:focus-visible {
    outline: var(--mica-focus-outline);
  }
  .fold svg {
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
  .text {
    overflow: hidden;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    text-decoration: none;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .open {
    cursor: pointer;
    outline: none;
  }
  /* The link or button covers the whole row; the other cells sit above it. */
  .open::after {
    content: "";
    position: absolute;
    inset: 0;
  }
  .open:focus-visible::after {
    outline: var(--mica-focus-outline);
    outline-offset: -2px;
  }
</style>
