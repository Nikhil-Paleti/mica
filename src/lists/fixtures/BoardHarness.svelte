<script lang="ts">
  import Board, { type BoardColumn, type BoardLabels } from "../Board.svelte";
  import DragHandle from "../DragHandle.svelte";

  interface Item {
    id: string;
    title: string;
  }

  let {
    onmove,
    onopen,
    labels,
    locale,
    live = false,
  }: {
    live?: boolean;
    onmove?: (item: Item, to: string, index: number) => void;
    onopen?: (item: Item) => void;
    labels?: Partial<BoardLabels>;
    locale?: string;
  } = $props();

  let columns: BoardColumn<Item>[] = $state([
    {
      key: "high",
      title: "High",
      items: [
        { id: "a", title: "Alpha" },
        { id: "b", title: "Bravo" },
      ],
    },
    { key: "medium", title: "Medium", items: [] },
    { key: "low", title: "Low", items: [{ id: "c", title: "Charlie" }] },
  ]);

  /** With `live`, applies each move, as an app would. */
  function move(item: Item, to: string, index: number) {
    onmove?.(item, to, index);
    if (!live) return;
    for (const column of columns)
      column.items = column.items.filter((i) => i.id !== item.id);
    columns.find((c) => c.key === to)!.items.splice(index, 0, item);
  }
</script>

<Board
  {columns}
  id={(item) => item.id}
  onmove={move}
  {onopen}
  {labels}
  {locale}
  selected="b"
  cardAttributes={(item) => ({
    class: `card-${item.id}`,
    "data-item": item.id,
  })}
>
  {#snippet card(item, state)}
    <span data-selected={state.selected}>{item.title}</span>
    {#if item.id === "a"}
      <DragHandle label="Drag Alpha" />
      <input aria-label="Note on Alpha" />
      <input type="checkbox" aria-label="Done Alpha" />
    {/if}
  {/snippet}
  {#snippet empty()}No tasks{/snippet}
</Board>
