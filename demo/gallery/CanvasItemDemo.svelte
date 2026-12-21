<script lang="ts">
  import { SegmentedControl, StatusIcon, type Option } from "../../src";
  import { CanvasItem, CanvasSurface } from "../../src/canvas";
  import Section from "./Section.svelte";

  type Card = {
    id: string;
    title: string;
    status: "todo" | "in_progress" | "done";
    x: number;
    y: number;
    width?: number;
    height?: number;
  };
  let cards = $state<Card[]>([
    { id: "1", title: "Measure the walls", status: "done", x: 0, y: 0 },
    {
      id: "2",
      title: "Pick the cabinets",
      status: "in_progress",
      x: 240,
      y: 0,
    },
    { id: "3", title: "Choose a worktop", status: "todo", x: 240, y: 112 },
    { id: "4", title: "Order the sink", status: "todo", x: 480, y: 56 },
    { id: "5", title: "Book the fitter", status: "todo", x: 0, y: 224 },
    { id: "6", title: "Clear the old kitchen", status: "todo", x: 480, y: 224 },
  ]);
  // Not on the canvas yet: drag one onto it.
  let unplaced = $state([
    { id: "7", title: "Paint the walls" },
    { id: "8", title: "Fit the lights" },
  ]);
  const type = "text/x-unplaced";
  let selected = $state<string[]>([]);
  let opened = $state("");
  let ground = $state<"pan" | "select">("pan");
  const grounds: Option<"pan" | "select">[] = [
    { value: "pan", label: "Drag pans" },
    { value: "select", label: "Drag selects" },
  ];
</script>

<Section
  title="CanvasItem"
  note="Items placed in canvas units. Click to select, Shift-click to add, or Shift-drag a box on the ground (a plain drag with Drag selects). Drag an item to move it and the selection with it, snapped to the grid (Alt places freely; on touch, a long press first). Select one item alone to resize it by its handles (or Alt, Shift and the arrows). Double-click or Enter opens. From the keyboard, arrows go to the nearest item, Space selects, Shift and arrows move it, Ctrl or ⌘ A selects all and Esc clears. Drag a chip onto the canvas to place it. Items off screen keep their box but don't draw their content."
>
  <div class="v3-stack">
    <div class="v3-row">
      <SegmentedControl
        label="Ground"
        options={grounds}
        bind:value={ground}
        size="sm"
      />
      {#each unplaced as card (card.id)}
        <span
          class="chip"
          role="listitem"
          draggable="true"
          ondragstart={(event) => event.dataTransfer?.setData(type, card.id)}
        >
          {card.title}
        </span>
      {/each}
      <span class="v3-muted">
        {selected.length} selected{opened ? `, opened ${opened}` : ""}
      </span>
    </div>
    <CanvasSurface
      label="Kitchen canvas"
      class="canvas"
      x={-32}
      y={-32}
      {ground}
      bind:selected
      onresize={(id, rect) =>
        Object.assign(
          cards.find((c) => c.id === id)!,
          rect,
        )}
      onmove={(moves) => {
        for (const move of moves)
          Object.assign(
            cards.find((c) => c.id === move.id)!,
            move,
          );
      }}
      canDrop={(event) => !!event.dataTransfer?.types.includes(type)}
      ondropat={(point, event) => {
        const id = event.dataTransfer?.getData(type);
        const card = unplaced.find((c) => c.id === id);
        if (!card) return;
        unplaced = unplaced.filter((c) => c !== card);
        const x = Math.round((point.x - 100) / 16) * 16;
        const y = Math.round((point.y - 20) / 16) * 16;
        cards.push({ ...card, status: "todo", x, y });
      }}
    >
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={card.width ?? 200}
          height={card.height}
          resizable
          onopen={() => (opened = card.title)}
        >
          <div class="card">
            <StatusIcon status={card.status} label="" />
            {card.title}
          </div>
        </CanvasItem>
      {/each}
    </CanvasSurface>
  </div>
</Section>

<style>
  .v3-stack :global(.canvas) {
    height: 360px;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
  .chip {
    padding: var(--mica-space-1) var(--mica-space-2);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    font: var(--mica-type-small);
    cursor: grab;
  }
  .card {
    box-sizing: border-box;
    height: 100%;
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    padding: 10px var(--mica-space-3);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-mini);
    font: var(--mica-type-small);
  }
</style>
