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
    /* A Material 3 list item: 56 high, 72 with a second line, body-large
       on-surface, with hover and press state layers and a
       secondary-container fill when selected. */
    li {
      position: relative;
      align-items: center;
      min-height: var(--mica-list-item);
      padding: 0 var(--mica-space-4);
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
    }
    li:has(
      :global(.mica-list-row-description),
      :global(.mica-column-row-description)
    ) {
      min-height: var(--mica-list-item-two-line);
    }
    .sm {
      min-height: var(--mica-control-md);
    }
    .sm:has(
      :global(.mica-list-row-description),
      :global(.mica-column-row-description)
    ) {
      min-height: var(--mica-list-item);
    }
    .interactive:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .interactive:has(:global(.mica-row-open-text:active)) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .selected,
    .current {
      background: var(--mica-app-accent-soft);
      color: var(--mica-app-accent-text);
    }
    .selected.interactive:hover,
    .current.interactive:hover {
      background: color-mix(
        in srgb,
        var(--mica-app-accent-text) var(--mica-state-hover),
        var(--mica-app-accent-soft)
      );
    }
    .selected.interactive:active,
    .current.interactive:has(:global(.mica-row-open-text:active)) {
      background: color-mix(
        in srgb,
        var(--mica-app-accent-text) var(--mica-state-pressed),
        var(--mica-app-accent-soft)
      );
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

    /* ListRow: leading, text and end in a line, 16 apart. */
    .mica-list-row {
      display: flex;
      gap: var(--mica-space-4);
    }
    .mica-list-row.sm {
      gap: var(--mica-space-3);
      padding: 0 var(--mica-space-3);
    }

    /* ColumnRow: one cell per column, on its ListColumns' grid. */
    .mica-column-row {
      display: grid;
      grid-template-columns: var(--row-columns);
      column-gap: var(--mica-column-gap, var(--mica-space-3));
    }

    /* TreeRow: each level steps in under its parent's 24px fold button. */
    .mica-list-row.mica-tree-row {
      --step: var(--mica-tree-indent);
      --start: var(--mica-space-2);
      padding-left: calc(var(--start) + var(--depth) * var(--step));
    }
    /* The guide: a line down from the middle of the parent's fold button,
       with an elbow into this row. Top-level rows have none. */
    .mica-list-row.mica-tree-child::after {
      content: "";
      position: absolute;
      top: 0;
      bottom: 0;
      left: calc(var(--start) + (var(--depth) - 1) * var(--step) + 11.5px);
      width: var(--mica-space-3);
      border-left: var(--mica-line-width) solid var(--mica-outline-variant);
      background: linear-gradient(
          var(--mica-outline-variant),
          var(--mica-outline-variant)
        )
        left 50% / 100% var(--mica-line-width) no-repeat;
      pointer-events: none;
    }
  }
</style>
