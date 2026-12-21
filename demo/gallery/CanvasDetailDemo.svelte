<script lang="ts">
  import {
    Badge,
    SegmentedControl,
    StatusIcon,
    type ItemStatus,
    type Option,
  } from "../../src";
  import { CanvasItem, CanvasSurface } from "../../src/canvas";
  import Section from "./Section.svelte";

  type Card = {
    id: string;
    title: string;
    status: ItemStatus;
    note: string;
    x: number;
    y: number;
  };
  const cards: Card[] = [
    {
      id: "1",
      title: "Measure the walls",
      status: "done",
      note: "Laser and tape, both rooms",
      x: 0,
      y: 0,
    },
    {
      id: "2",
      title: "Pick the cabinets",
      status: "in_progress",
      note: "Two quotes in, one to go",
      x: 256,
      y: 0,
    },
    {
      id: "3",
      title: "Choose a worktop",
      status: "todo",
      note: "Oak or quartz",
      x: 0,
      y: 128,
    },
    {
      id: "4",
      title: "Book the fitter",
      status: "todo",
      note: "After the cabinets arrive",
      x: 256,
      y: 128,
    },
  ];
  const zooms: Option<string>[] = [
    { value: "1", label: "100%" },
    { value: "0.6", label: "60%" },
    { value: "0.3", label: "30%" },
  ];
  let zoom = $state("1");
  let scale = $state(1);
  let surface = $state<CanvasSurface>();
  $effect(() => {
    surface?.zoomTo(Number(zoom), { x: 0, y: 0 });
  });
</script>

<Section
  title="Detail levels"
  note="Content reads the zoom as detail: full at 100%, compact below 75%, an overview below 40% (move the thresholds with levels). Here a card drops its note when compact, and becomes a tinted block when zoomed out. Text with the class mica-canvas-readable grows as the canvas zooms out, so the titles stay readable."
>
  <div class="v3-stack">
    <SegmentedControl
      label="Zoom"
      options={zooms}
      bind:value={zoom}
      size="sm"
    />
    <CanvasSurface
      bind:this={surface}
      label="Detail canvas"
      class="canvas"
      bind:scale
      x={-24}
      y={-24}
    >
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={224}
          height={96}
        >
          {#snippet children({ detail })}
            <div class="card {detail}">
              {#if detail === "overview"}
                <span class="mica-canvas-readable">{card.title}</span>
              {:else}
                <div class="head">
                  <StatusIcon status={card.status} label="" />
                  <span class="title mica-canvas-readable">{card.title}</span>
                </div>
                {#if detail === "full"}
                  <p class="note">{card.note}</p>
                  <Badge>Kitchen</Badge>
                {/if}
              {/if}
            </div>
          {/snippet}
        </CanvasItem>
      {/each}
    </CanvasSurface>
    <span class="v3-muted">Zoom {Math.round(scale * 100)}%</span>
  </div>
</Section>

<style>
  .v3-stack :global(.canvas) {
    height: 320px;
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
  }
  .card {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--mica-space-2);
    height: 100%;
    padding: 10px var(--mica-space-3);
    overflow: hidden;
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface-container-low);
    box-shadow: var(--mica-elevation-1);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
  .card.overview {
    justify-content: center;
    border-color: transparent;
    background: var(--mica-surface-container-highest);
    box-shadow: none;
    font-weight: var(--mica-weight-medium);
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  .title {
    font-weight: var(--mica-weight-medium);
  }
  .note {
    margin: 0;
    color: var(--mica-on-surface-variant);
  }
</style>
