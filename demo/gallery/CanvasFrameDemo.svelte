<script lang="ts">
  import { StatusIcon } from "../../src";
  import { CanvasFrame, CanvasItem, CanvasSurface } from "../../src/canvas";
  import Section from "./Section.svelte";

  type Box = { id: string; x: number; y: number };
  type Frame = Box & {
    label: string;
    color?: string;
    lane?: boolean;
    hint?: string;
    width: number;
    height: number;
  };
  type Card = Box & { title: string; status: "todo" | "in_progress" | "done" };
  let frames = $state<Frame[]>([
    {
      id: "cabinets",
      label: "Cabinets",
      color: "amber",
      x: 0,
      y: 0,
      width: 496,
      height: 208,
    },
    {
      id: "pantry",
      label: "Pantry",
      color: "teal",
      x: 528,
      y: 0,
      width: 256,
      height: 208,
    },
    {
      id: "done",
      label: "Done",
      lane: true,
      hint: "Sets Done",
      x: 816,
      y: 0,
      width: 256,
      height: 208,
    },
  ]);
  let cards = $state<Card[]>([
    { id: "1", title: "Sand the doors", status: "done", x: 16, y: 48 },
    { id: "2", title: "Pick a paint", status: "in_progress", x: 256, y: 48 },
    { id: "3", title: "Paint the doors", status: "todo", x: 256, y: 128 },
    { id: "4", title: "Measure the shelves", status: "todo", x: 544, y: 48 },
    { id: "5", title: "Price a new sink", status: "todo", x: 544, y: 128 },
  ]);
  let selected = $state<string[]>([]);
  const all = () => [...frames, ...cards] as (Box & Partial<Frame>)[];
</script>

<Section
  title="CanvasFrame"
  note="Named, tinted groups on the canvas, drawn under the items and connectors. A lane is drawn dashed, with a hint of what dropping in it does: its onadd gets the items a move brings in, so here a card let go in Done is marked done. Its header holds a dot in its color, its name and how many items sit in it: those whose middle is inside it. Drag a frame by its header (or select it and use Shift and the arrows) and what sits in it moves along; onmove gets the frame and each item. Its body lets the pointer through, so a drag there still pans or draws a selection box, and a box picks a frame only when it takes in all of it. Select a frame alone to resize it. Frames are skipped by the arrow keys and connector handles: Tab reaches them."
>
  <div class="frame-demo">
    <CanvasSurface
      label="Kitchen plan"
      class="canvas"
      fitOnMount
      bind:selected
      onmove={(moves) => {
        for (const move of moves)
          Object.assign(
            all().find((b) => b.id === move.id)!,
            move,
          );
      }}
      onresize={(id, rect) =>
        Object.assign(
          frames.find((f) => f.id === id)!,
          rect,
        )}
    >
      {#each frames as frame (frame.id)}
        <CanvasFrame {...frame} />
      {/each}
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={208}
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
  .frame-demo :global(.canvas) {
    height: 320px;
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
  }
  .card {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    padding: 10px var(--mica-space-3);
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface-container-low);
    box-shadow: var(--mica-elevation-1);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
</style>
