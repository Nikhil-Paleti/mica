<script lang="ts">
  import {
    Board,
    DragHandle,
    PriorityIcon,
    StatusIcon,
    type BoardColumn,
    type ItemPriority,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  interface Card {
    id: string;
    title: string;
    status: ItemStatus;
    priority: ItemPriority;
  }
  let cards = $state<Card[]>([
    {
      id: "ENG-41",
      title: "Opaque issue panel",
      status: "in_progress",
      priority: 1,
    },
    { id: "ENG-42", title: "Glass dropdowns", status: "todo", priority: 2 },
    {
      id: "ENG-45",
      title: "Interaction patterns page",
      status: "todo",
      priority: 3,
    },
    { id: "ENG-38", title: "Year grid", status: "done", priority: 4 },
  ]);
  const order: { key: ItemStatus; title: string }[] = [
    { key: "todo", title: "Todo" },
    { key: "in_progress", title: "In progress" },
    { key: "in_review", title: "In review" },
    { key: "done", title: "Done" },
  ];
  const columns: BoardColumn<Card>[] = $derived(
    order.map((column) => ({
      ...column,
      items: cards.filter((card) => card.status === column.key),
    })),
  );
  let selected = $state<string>();

  function onmove(card: Card, to: string, index: number) {
    const rest = cards.filter((c) => c.id !== card.id);
    const moved = { ...card, status: to as ItemStatus };
    const peers = rest.filter((c) => c.status === to);
    const before = peers[index];
    const at = before ? rest.indexOf(before) : rest.length;
    rest.splice(at, 0, moved);
    cards = rest;
  }
</script>

<Section
  title="Board"
  note="Drag cards with the mouse, or hold one on touch; tap or click to open; or focus one and press Shift with the arrow keys. Escape cancels a drag. Columns shrink to share a narrow board, down to --mica-board-column-min-width, then it scrolls. Set --mica-board-column-max-width, as here, and they grow to fill a wide one."
>
  <div class="frame">
    <Board
      {columns}
      id={(card) => card.id}
      {onmove}
      onopen={(card) => (selected = card.id)}
      {selected}
      label="Issues by status"
    >
      {#snippet columnIcon(column)}<StatusIcon
          status={column.key as ItemStatus}
          label=""
        />{/snippet}
      {#snippet card(card)}
        <span class="top">
          <span class="id">{card.id}</span>
          <DragHandle label="Drag {card.id}" />
        </span>
        <span class="title">{card.title}</span>
        <PriorityIcon priority={card.priority} />
      {/snippet}
      {#snippet empty()}No issues{/snippet}
    </Board>
  </div>
</Section>

<style>
  .frame {
    --mica-board-column-max-width: 420px;
    height: 400px;
    overflow: auto;
  }
  .top {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .id {
    display: block;
    color: var(--mica-on-surface-variant);
    font: var(--mica-type-label-medium);
    font-family: var(--mica-font-mono);
  }
  .title {
    display: block;
    margin: 0 0 var(--mica-space-1);
  }
</style>
