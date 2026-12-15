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
  const template = $derived(
    visible
      .map(
        (column) =>
          column.width ?? (column.id === main ? "minmax(0, 1fr)" : "auto"),
      )
      .join(" "),
  );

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
    ? "var(--mica-row-sm)"
    : undefined}
  bind:clientWidth={width}
>
  {#if header}
    <div class="mica-list-columns-head" class:sticky aria-hidden="true">
      {#each visible as column (column.id)}
        <span class="mica-list-columns-label {column.align ?? 'start'}">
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
    .mica-list-columns-head {
      display: grid;
      grid-template-columns: var(--columns);
      column-gap: var(--mica-column-gap, var(--mica-space-3));
      align-items: center;
      height: var(--mica-row-sm);
      padding: 0 var(--mica-space-4);
      border-bottom: var(--mica-line-width) solid var(--mica-line);
      background: var(--mica-raised);
      color: var(--mica-text-3);
      font: var(--mica-type-small);
    }
    .mica-list-columns-head.sticky {
      position: sticky;
      top: 0;
      z-index: 2;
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
