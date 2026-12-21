<script lang="ts">
  import type { Option } from "../../src";
  import {
    CanvasFrame,
    CanvasItem,
    CanvasSurface,
    CanvasToolbar,
  } from "../../src/canvas";
  import Section from "./Section.svelte";

  const tools: Option[] = [
    { value: "select", label: "Select", icon: "cursor", hint: "V" },
    { value: "pan", label: "Pan", icon: "pan", hint: "H" },
    { value: "frame", label: "Frame", icon: "frame", hint: "F" },
    { value: "note", label: "Note", icon: "note", hint: "N" },
    { value: "link", label: "Link", icon: "link", hint: "L" },
  ];
  let tool = $state("select");
  const cards = [
    { id: "1", title: "Sand the doors", x: 16, y: 48 },
    { id: "2", title: "Paint the doors", x: 272, y: 48 },
    { id: "3", title: "Pick a paint", x: 16, y: 144 },
  ];
</script>

<Section
  title="CanvasToolbar"
  note="A bar of tools and zooms for a CanvasSurface's overlay, at its bottom middle. One tool is pressed at a time: Select and Pan by default, and the app adds its own, such as Frame, Note and Link, with mica's canvas icons. What a tool does is the app's: here Select draws selection boxes and Pan drags the view, through the surface's ground. The zoom buttons go to Overview (everything fitted), 50% and 100%, and show pressed while the canvas is there. The arrows move between its buttons."
>
  <div class="toolbar-demo">
    <p class="v3-muted">Tool: {tool}</p>
    <CanvasSurface
      label="Kitchen plan"
      class="canvas"
      x={-24}
      y={-24}
      ground={tool === "pan" ? "pan" : "select"}
    >
      <CanvasFrame
        id="cabinets"
        label="Cabinets"
        color="amber"
        x={0}
        y={0}
        width={512}
        height={208}
      />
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
        <CanvasToolbar {tools} bind:tool />
      {/snippet}
    </CanvasSurface>
  </div>
</Section>

<style>
  .toolbar-demo :global(.canvas) {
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
