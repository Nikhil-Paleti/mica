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
  }: {
    onmove?: (item: Item, to: string, index: number) => void;
    onopen?: (item: Item) => void;
    labels?: Partial<BoardLabels>;
    locale?: string;
  } = $props();

  const columns: BoardColumn<Item>[] = [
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
  ];
</script>

<Board
  {columns}
  id={(item) => item.id}
  {onmove}
  {onopen}
  {labels}
  {locale}
  selected="b"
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
