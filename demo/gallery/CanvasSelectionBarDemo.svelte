<script lang="ts">
  import { Button } from "../../src";
  import {
    CanvasItem,
    CanvasSelectionBar,
    CanvasSurface,
  } from "../../src/canvas";
  import Section from "./Section.svelte";

  const cards = [
    { id: "1", title: "Sand the doors", x: 16, y: 72 },
    { id: "2", title: "Paint the doors", x: 272, y: 72 },
    { id: "3", title: "Pick a paint", x: 16, y: 168 },
  ];
  let selected = $state(["2"]);
  let opened = $state("");
</script>

<Section
  title="CanvasSelectionBar"
  note="A bar at the top middle of a CanvasSurface's overlay, shown while something is selected: what it is, by name or count, the keys that act on it, and the app's own buttons. The default hints are Enter opens it, and L draws a link when the surface has onconnect; hints hide on touch screens. It is a status, so screen readers hear the selection as it changes."
>
  <div class="bar-demo">
    <CanvasSurface
      label="Kitchen plan"
      class="canvas"
      x={-24}
      y={-24}
      bind:selected
      onconnect={() => {}}
    >
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={208}
          onopen={() => (opened = card.title)}
        >
          <div class="card">{card.title}</div>
        </CanvasItem>
      {/each}
      {#snippet overlay()}
        <CanvasSelectionBar>
          {#snippet children(ids)}
            <Button
              size="sm"
              variant="ghost"
              class="on-accent"
              onclick={() => (opened = ids.join(", "))}
            >
              Open
            </Button>
          {/snippet}
        </CanvasSelectionBar>
      {/snippet}
    </CanvasSurface>
    {#if opened}<p class="v3-muted">Opened {opened}</p>{/if}
  </div>
</Section>

<style>
  .bar-demo :global(.canvas) {
    height: 280px;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
  .bar-demo :global(.on-accent) {
    color: inherit;
  }
  .card {
    box-sizing: border-box;
    padding: 10px var(--mica-space-3);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-mini);
    font: var(--mica-type-small);
  }
</style>
