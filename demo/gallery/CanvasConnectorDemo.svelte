<script lang="ts">
  import { SegmentedControl, StatusIcon, type Option } from "../../src";
  import { CanvasConnector, CanvasItem, CanvasSurface } from "../../src/canvas";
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
    { id: "1", title: "Measure the walls", status: "done", x: 0, y: 64 },
    {
      id: "2",
      title: "Pick the cabinets",
      status: "in_progress",
      x: 288,
      y: 0,
    },
    { id: "3", title: "Choose a worktop", status: "todo", x: 288, y: 144 },
    { id: "4", title: "Book the fitter", status: "todo", x: 576, y: 64 },
  ]);
  type Link = {
    id: string;
    from: string;
    to: string;
    line?: "solid" | "dashed" | "dotted";
    label?: string;
    weight?: "regular" | "heavy";
    color?: string;
    interactive?: boolean;
  };
  let links = $state<Link[]>([
    { id: "1-2", from: "1", to: "2" },
    { id: "1-3", from: "1", to: "3", line: "dotted" },
    { id: "2-4", from: "2", to: "4", label: "blocks" },
    { id: "3-4", from: "3", to: "4", line: "dashed", label: "if quartz" },
    { id: "2-3", from: "2", to: "3", weight: "heavy", interactive: false },
    {
      id: "1-4",
      from: "1",
      to: "4",
      line: "dashed",
      color: "info",
      label: "suggested",
    },
  ]);
  let selected = $state<string[]>([]);
  let opened = $state("");
  let end = $state<"arrow" | "none">("arrow");
  const ends: Option<"arrow" | "none">[] = [
    { value: "arrow", label: "Arrows" },
    { value: "none", label: "Plain" },
  ];
</script>

<Section
  title="CanvasConnector"
  note="Curves between items, from an item's id to another's, or to a point. Each leaves and arrives square to the sides its items face each other on, picked again as they move, or the sides you give it. Ends are an arrow or plain, and lines solid, dashed or dotted, keeping their width on screen at any zoom. A label sits in a pill at the middle, hidden in the overview when zoomed far out. A heavy weight draws a thicker line and larger arrows, and a color (a label hue, a state or any CSS color) tells kinds of links apart, its label included. With interactive false a connector is only drawn, even with an id: here the heavy one from Pick the cabinets can't be selected or deleted. Drag or resize a card: the lines follow it live. Connectors draw under the items and only when on screen. Give one an id and it selects like an item: click its line or label, Shift-click to add, or Tab to it and press Space; Delete hands the selection to the surface's ondelete. With onconnect, hover a card or select it alone and drag one of the handles on its sides to another card, or onto the ground for a new one; from the keyboard, press L on a card, pick another with the arrows and press Enter."
>
  <div class="v3-stack">
    <div class="v3-row">
      <SegmentedControl
        label="Ends"
        options={ends}
        bind:value={end}
        size="sm"
      />
    </div>
    <CanvasSurface
      label="Kitchen plan"
      class="canvas"
      x={-40}
      y={-48}
      bind:selected
      onconnect={({ from, to, at }) => {
        let target = to;
        // Dropped on the ground: a new card there.
        if (!target) {
          target = String(Math.max(...cards.map((c) => +c.id)) + 1);
          cards.push({
            id: target,
            title: "New step",
            status: "todo",
            x: Math.round((at.x - 100) / 16) * 16,
            y: Math.round((at.y - 20) / 16) * 16,
          });
        }
        const id = `${from}-${target}`;
        if (!links.some((l) => l.id === id))
          links.push({ id, from, to: target });
      }}
      ondelete={(ids) => {
        cards = cards.filter((c) => !ids.includes(c.id));
        links = links.filter(
          (l) =>
            !ids.includes(l.id) &&
            cards.some((c) => c.id === l.from) &&
            cards.some((c) => c.id === l.to),
        );
      }}
      onmove={(moves) => {
        for (const move of moves)
          Object.assign(
            cards.find((c) => c.id === move.id)!,
            move,
          );
      }}
      onresize={(id, rect) =>
        Object.assign(
          cards.find((c) => c.id === id)!,
          rect,
        )}
    >
      {#each links as link (link.id)}
        <CanvasConnector
          id={link.id}
          from={link.from}
          to={link.to}
          line={link.line}
          label={link.label}
          weight={link.weight}
          color={link.color}
          interactive={link.interactive}
          {end}
          onopen={() => (opened = link.label ?? link.id)}
        />
      {/each}
      {#each cards as card (card.id)}
        <CanvasItem
          id={card.id}
          label={card.title}
          x={card.x}
          y={card.y}
          width={card.width ?? 200}
          height={card.height}
          resizable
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
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
  }
  .card {
    box-sizing: border-box;
    height: 100%;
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
