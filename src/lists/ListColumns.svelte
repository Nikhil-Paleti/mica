<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { setColumns, type ListColumn } from "./columns.svelte";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /** The columns, left to right. Rows draw them with `ColumnRow`'s `cell` snippet. */
    columns: ListColumn[];
    /** `ColumnRow`s, in `ListGroup`s or a plain `<ul>`. */
    children: Snippet;
    /**
     * Space between columns, any CSS length. Default `--mica-space-3`. Sets
     * `--mica-column-gap`, which apps can also set themselves.
     */
    gap?: string;
    /** Show the row of column names above the rows. */
    header?: boolean;
    /** The header stays at the top while the rows scroll. */
    sticky?: boolean;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    columns,
    children,
    gap,
    header = true,
    sticky = true,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  let width = $state(0);
  // Nothing is hidden until the list has been measured.
  const visible = $derived(
    columns.filter(
      (column) =>
        column.main || !column.hideBelow || !width || width >= column.hideBelow,
    ),
  );
  const main = $derived(
    (
      columns.find((column) => column.main) ??
      columns.find((column) => !column.width)
    )?.id,
  );
  // Widths of the "content" columns, in px, measured from their cells.
  let sizes = $state<Record<string, number>>({});
  const track = (column: ListColumn) => {
    if (column.width !== "content") {
      return column.width ?? (column.id === main ? "minmax(0, 1fr)" : "auto");
    }
    const size = sizes[column.id];
    const max = column.maxWidth;
    if (size) return max ? `min(${size}px, ${max})` : `${size}px`;
    return max ? `fit-content(${max})` : "max-content";
  };
  const template = $derived(visible.map(track).join(" "));

  // A "content" column is as wide as its widest cell: each cell, let out to
  // its full width for a moment, is measured before the page paints.
  const measure = () => {
    const ids = visible.filter((c) => c.width === "content").map((c) => c.id);
    if (!ref || !ids.length) return;
    ref.dataset.measuring = "";
    const next: Record<string, number> = {};
    for (const id of ids) {
      const cells = ref.querySelectorAll(`[data-column="${CSS.escape(id)}"]`);
      const widths = [...cells].map((c) => c.getBoundingClientRect().width);
      next[id] = Math.ceil(Math.max(0, ...widths));
    }
    delete ref.dataset.measuring;
    if (ids.some((id) => next[id] !== sizes[id])) sizes = next;
  };
  $effect(() => {
    void visible;
    measure();
  });
  const fits = $derived(columns.some((column) => column.width === "content"));
  // Measure again when rows, their text or the fonts change.
  $effect(() => {
    if (!fits || !ref) return;
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new MutationObserver(later);
    observer.observe(ref, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    document.fonts?.ready.then(later);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  });

  setColumns({
    get visible() {
      return visible;
    },
    get main() {
      return main;
    },
    get template() {
      return template;
    },
  });
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-list-columns", className]}
  style:--columns={template}
  style:--mica-column-gap={gap}
  style:--mica-list-sticky-top={header && sticky
    ? "var(--mica-control-lg)"
    : undefined}
  bind:clientWidth={width}
>
  {#if header}
    <div class="mica-list-columns-head" class:sticky aria-hidden="true">
      {#each visible as column (column.id)}
        <span
          class="mica-list-columns-label {column.align ?? 'start'}"
          data-column={column.id}
        >
          {#if column.head}
            {@render column.head()}
          {:else}
            {column.label ?? ""}
          {/if}
        </span>
      {/each}
    </div>
  {/if}
  {@render children()}
</div>

<style>
  @layer mica {
    .mica-list-columns {
      min-width: 0;
    }
    /* The column names: title-small on-surface-variant, 48 high, over a
       divider. */
    .mica-list-columns-head {
      display: grid;
      grid-template-columns: var(--columns);
      column-gap: var(--mica-column-gap, var(--mica-space-3));
      align-items: center;
      height: var(--mica-control-lg);
      padding: 0 var(--mica-space-4);
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
      background: var(--mica-surface);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
    }
    .mica-list-columns-head.sticky {
      position: sticky;
      top: 0;
      z-index: 2;
    }
    .mica-list-columns[data-measuring] :global([data-column]) {
      width: max-content;
    }
    .mica-list-columns-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .center {
      text-align: center;
    }
    .end {
      text-align: right;
    }
  }
</style>
