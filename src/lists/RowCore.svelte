<!--
  Internal: the row element ListRow (and so TreeRow) and ColumnRow share. It
  draws the <li> with its height, divider, hover, selected and current fill,
  the current bar and, for tree rows, the indent and the guide line. The
  caller passes its own root classes (mica-list-row or
  mica-column-row, the size, the app's class) and draws what is
  inside. Not exported from mica.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";

  type Props = Omit<HTMLLiAttributes, "class" | "children"> & {
    /** The root classes: mica-list-row or mica-column-row, the size and the app's class. Tree rows add mica-tree-row (and mica-tree-child below the top) with --depth in `style`. */
    class: ClassValue;
    /** The row element. */
    ref?: HTMLLIElement | null;
    children: Snippet;
    selected?: boolean;
    current?: boolean;
    muted?: boolean;
    /** It opens: a link or button covers it. */
    interactive?: boolean;
    /** A ColumnRow's grid template. */
    columns?: string;
  };

  let {
    class: className,
    children,
    selected = false,
    current = false,
    muted = false,
    interactive = false,
    columns,
    ref = $bindable(null),
    ...rest
  }: Props = $props();
</script>

<li
  {...rest}
  bind:this={ref}
  class={className}
  class:selected
  class:current
  class:muted
  class:interactive
  style:--row-columns={columns}
>
  {@render children()}
</li>

<style>
  @layer mica {
    li {
      position: relative;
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

    /* ListRow: leading, text and end in a line. */
    .mica-list-row {
      display: flex;
      gap: var(--mica-space-3);
    }
    .mica-list-row.sm {
      gap: 10px;
      padding: 0 var(--mica-space-3);
    }

    /* ColumnRow: one cell per column, on its ListColumns' grid. */
    .mica-column-row {
      display: grid;
      grid-template-columns: var(--row-columns);
      column-gap: var(--mica-column-gap, var(--mica-space-3));
    }

    /* TreeRow: each level steps in under its parent's fold button. */
    .mica-list-row.mica-tree-row {
      --step: var(--mica-tree-indent);
      --start: 10px;
      padding-left: calc(var(--start) + var(--depth) * var(--step));
    }
    /* The guide: a line down from the parent's fold button, with an elbow
       into this row. Top-level rows have none. */
    .mica-list-row.mica-tree-child::after {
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
  }
</style>
