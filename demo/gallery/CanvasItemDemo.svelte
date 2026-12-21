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
  };
  const cards: Card[] = [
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
  ];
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
  note="Items placed in canvas units. Click to select, Shift-click to add, or Shift-drag a box on the ground (a plain drag with Drag selects). Double-click or Enter opens. From the keyboard, arrows go to the nearest item that way, Space selects, Ctrl or ⌘ A selects all and Esc clears. Items off screen keep their box but don't draw their content."
>
  <div class="v3-stack">
    <div class="v3-row">
      <SegmentedControl
        label="Ground"
        options={grounds}
        bind:value={ground}
        size="sm"
      />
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
    >
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={200}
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
  .card {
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
