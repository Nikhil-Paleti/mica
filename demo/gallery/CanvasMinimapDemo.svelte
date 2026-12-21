<script lang="ts">
  import {
    CanvasFrame,
    CanvasItem,
    CanvasMinimap,
    CanvasSurface,
  } from "../../src/canvas";
  import Section from "./Section.svelte";

  const frames = [
    {
      id: "cabinets",
      label: "Cabinets",
      color: "amber",
      x: 0,
      y: 0,
      width: 512,
      height: 304,
    },
    {
      id: "pantry",
      label: "Pantry",
      color: "teal",
      x: 560,
      y: 0,
      width: 256,
      height: 208,
    },
    {
      id: "lights",
      label: "Lighting",
      color: "blue",
      x: 0,
      y: 352,
      width: 512,
      height: 160,
    },
    {
      id: "later",
      label: "Later",
      color: "purple",
      x: 864,
      y: 0,
      width: 256,
      height: 304,
    },
  ];
  const cards = [
    { id: "1", title: "Sand the doors", x: 16, y: 48 },
    { id: "2", title: "Paint the doors", x: 272, y: 48 },
    { id: "3", title: "Pick a paint", x: 16, y: 144 },
    { id: "4", title: "Measure the shelves", x: 576, y: 48 },
    { id: "5", title: "Pick the lights", x: 16, y: 400 },
    { id: "6", title: "Price a new sink", x: 880, y: 48 },
  ];
</script>

<Section
  title="CanvasMinimap"
  note="The whole canvas in small, in a CanvasSurface's overlay: frames in their colors, items in gray and the view as an outline. It sits at the bottom left; a class moves it. Click or drag in it to move the view there. It is a pointer aid only, hidden from screen readers, since the keys already move the view."
>
  <div class="minimap-demo">
    <CanvasSurface label="Kitchen plan" class="canvas" x={-24} y={-24}>
      {#each frames as frame (frame.id)}
        <CanvasFrame {...frame} resizable={false} />
      {/each}
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={208}
        >
          <div class="card">{card.title}</div>
        </CanvasItem>
      {/each}
      {#snippet overlay()}
        <CanvasMinimap />
      {/snippet}
    </CanvasSurface>
  </div>
</Section>

<style>
  .minimap-demo :global(.canvas) {
    height: 360px;
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
  }
  .card {
    box-sizing: border-box;
    padding: 10px var(--mica-space-3);
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface-container-low);
    box-shadow: var(--mica-elevation-1);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
</style>
