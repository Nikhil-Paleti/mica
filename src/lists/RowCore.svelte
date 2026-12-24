<!--
  Internal: the row element ListRow (and so TreeRow) and ColumnRow share. It
  draws the <li> with its height, corners, hover, selected and current fill
  and, for tree rows, the indent and the guide line. The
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
    /* A Material 3 list item, in the segmented style: 56 high, 72 with a
       second line, on a tint of its own with 2px between items. Corners are
       4, 16 at both ends of the list, and open up to 12 under the pointer
       and 16 when pressed, focused or selected. */
    li {
      --row-container: var(--mica-list-item-container);
      --row-label: var(--mica-on-surface);
      --row-space: 10px;
      /* What sits in a row (a track, a key cap, a gray badge) stays a step
         above the row's own fill, whichever that is. */
      --mica-surface-container-highest: color-mix(
        in srgb,
        var(--mica-on-surface) 12%,
        transparent
      );
      position: relative;
      align-items: center;
      min-height: var(--mica-list-item);
      padding: 0 var(--mica-space-4);
      border-radius: var(--row-corner, var(--mica-shape-extra-small));
      background: var(--row-container);
      color: var(--row-label);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        border-radius var(--mica-duration-short4) var(--mica-easing-standard);
    }
    li:first-child {
      border-start-start-radius: var(--mica-shape-large);
      border-start-end-radius: var(--mica-shape-large);
    }
    li:last-child {
      border-end-start-radius: var(--mica-shape-large);
      border-end-end-radius: var(--mica-shape-large);
    }
    li:not(:last-child) {
      margin-bottom: 2px;
    }
    li:has(
      :global(.mica-list-row-description),
      :global(.mica-column-row-description)
    ) {
      min-height: var(--mica-list-item-two-line);
    }
    .sm {
      --row-space: var(--mica-space-1);
      min-height: var(--mica-control-md);
    }
    .sm:has(
      :global(.mica-list-row-description),
      :global(.mica-column-row-description)
    ) {
      min-height: var(--mica-list-item);
    }
    .selected,
    .current {
      --progress-track: var(--mica-surface-container-highest);
      --row-corner: var(--mica-shape-large);
      --row-container: var(--mica-app-accent-soft);
      --row-label: var(--mica-app-accent-text);
      --row-quiet: var(--mica-app-accent-text);
    }
    .interactive:hover {
      background: color-mix(
        in srgb,
        var(--row-label) var(--mica-state-hover),
        var(--row-container)
      );
    }
    .interactive:hover:not(.selected, .current) {
      --row-corner: var(--mica-shape-medium);
    }
    .interactive:has(
      :global(.mica-row-open-text:is(:focus-visible, [aria-expanded="true"]))
    ) {
      --row-corner: var(--mica-shape-large);
      background: color-mix(
        in srgb,
        var(--row-label) var(--mica-state-focus),
        var(--row-container)
      );
    }
    .interactive:has(:global(.mica-row-open-text:active)) {
      --row-corner: var(--mica-shape-large);
      background: color-mix(
        in srgb,
        var(--row-label) var(--mica-state-pressed),
        var(--row-container)
      );
    }

    /* A row with one quiet field for its text is that field's: a press
       anywhere goes to it, and its states are drawn on the row. */
    li:has(:global(.mica-row-open-text > .quiet)):not(
        :has(:global(.quiet ~ .quiet))
      ) {
      &:hover:not(:has(:global(:is(:disabled, [data-disabled])))) {
        --row-corner: var(--mica-shape-medium);
        background: color-mix(
          in srgb,
          var(--row-label) var(--mica-state-hover),
          var(--row-container)
        );
      }
      &:has(
        :global(
          .mica-row-open-text > .quiet:is(:focus-within, [aria-expanded="true"])
        )
      ) {
        --row-corner: var(--mica-shape-large);
        background: color-mix(
          in srgb,
          var(--row-label) var(--mica-state-focus),
          var(--row-container)
        );
      }
      &:has(
        :global(
          .mica-row-open-text > .quiet:focus-visible,
          .mica-row-open-text > .quiet :focus-visible
        )
      ) {
        outline: var(--mica-focus-outline);
        outline-offset: calc(
          -1 * var(--mica-focus-offset) - var(--mica-line-width)
        );
      }
      :global(.mica-row-open-text > .quiet.quiet) {
        position: static;
        background: none;
        outline: none;
      }
      :global(.mica-row-open-text > .quiet::before) {
        content: "";
        position: absolute;
        inset: 0;
      }
      :global(.mica-row-open-text > .quiet > *) {
        position: relative;
      }
    }

    /* ListRow: leading, text and end in a line, 12 apart. */
    .mica-list-row {
      display: flex;
      gap: var(--mica-space-3);
    }
    .mica-list-row.sm {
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
      top: -2px;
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
