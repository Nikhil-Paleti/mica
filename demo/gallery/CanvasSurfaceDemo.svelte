<script lang="ts">
  import { Button } from "../../src";
  import { CanvasSurface } from "../../src/canvas";
  import Section from "./Section.svelte";

  let x = $state(-40);
  let y = $state(-40);
  let scale = $state(1);
  let surface = $state<CanvasSurface>();

  // Plain boxes placed in canvas units; CanvasItem does this for real items.
  const shapes = [
    { x: 0, y: 0, width: 200, height: 88, title: "Measure the walls" },
    { x: 260, y: 40, width: 200, height: 88, title: "Pick the cabinets" },
    { x: 120, y: 200, width: 220, height: 120, title: "Order the worktop" },
    { x: 640, y: 320, width: 200, height: 88, title: "Book the fitter" },
  ];
  const bounds = { x: 0, y: 0, width: 840, height: 408 };
</script>

<Section
  title="CanvasSurface"
  note="A plane to pan and zoom. Drag the ground, scroll, or use the arrow keys to move; pinch, Ctrl and the wheel, or plus and minus to zoom. On a touch screen one finger pans and two pinch. The dots follow the grid and thin out as you zoom out. The overlay snippet holds what stays put, like these zoom buttons."
>
  <CanvasSurface
    bind:this={surface}
    label="Kitchen canvas"
    class="canvas"
    bind:x
    bind:y
    bind:scale
  >
    {#each shapes as shape (shape.title)}
      <div
        class="shape"
        style:left="{shape.x}px"
        style:top="{shape.y}px"
        style:width="{shape.width}px"
        style:height="{shape.height}px"
      >
        {shape.title}
      </div>
    {/each}
    {#snippet overlay()}
      <div class="zoom">
        <Button size="sm" onclick={() => surface?.zoomTo(scale / 1.25)}>
          −
        </Button>
        <span class="percent">{Math.round(scale * 100)}%</span>
        <Button size="sm" onclick={() => surface?.zoomTo(scale * 1.25)}>
          +
        </Button>
        <Button size="sm" onclick={() => surface?.fit(bounds)}>Fit</Button>
      </div>
    {/snippet}
  </CanvasSurface>
</Section>

<style>
  :global(.canvas) {
    height: 360px;
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
  }
  .shape {
    position: absolute;
    box-sizing: border-box;
    padding: var(--mica-space-3);
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface-container-low);
    box-shadow: var(--mica-elevation-1);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
  .zoom {
    position: absolute;
    right: var(--mica-space-3);
    bottom: var(--mica-space-3);
    display: flex;
    align-items: center;
    gap: var(--mica-space-1);
    padding: var(--mica-space-1);
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface-container);
  }
  .percent {
    min-width: 4ch;
    color: var(--mica-on-surface-variant);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
</style>
