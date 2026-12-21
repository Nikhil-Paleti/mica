<script lang="ts">
  import { Badge, Card, IconChip, ProgressCount } from "../../src";
  import Section from "./Section.svelte";

  const things = [
    {
      id: "reading",
      name: "Reading",
      note: "Two books a month, one of them fiction.",
      icon: "bookmark",
      color: "purple",
      done: 3,
      total: 8,
    },
    {
      id: "garden",
      name: "Garden",
      note: "Beds ready before the first frost.",
      icon: "sun",
      color: "green",
      done: 5,
      total: 6,
    },
    {
      id: "music",
      name: "Language",
      note: "One new piece a month, played from memory.",
      icon: "lightbulb",
      color: "blue",
      done: 1,
      total: 4,
    },
  ];
  let open = $state("garden");
  let ticked = $state(0);
</script>

<Section
  title="Card"
  note="A surface for one thing in a grid. With onclick or href the whole card is one button or link: it takes a state layer and lifts on hover, takes keyboard focus, and a selected card is ringed in its own color. Buttons on the card keep their own presses."
>
  <ul class="grid">
    {#each things as thing (thing.id)}
      <Card
        element="li"
        label={thing.name}
        onclick={() => (open = thing.id)}
        selected={open === thing.id}
        color={thing.color}
      >
        <div class="top">
          <IconChip icon={thing.icon} color={thing.color} />
          <div class="text">
            <strong>{thing.name}</strong>
            <span>{thing.note}</span>
          </div>
        </div>
        <ProgressCount
          value={thing.done}
          max={thing.total}
          label="Steps"
          format="long"
          width="fill"
        />
        <div class="foot">
          <Badge variant="outline" size="sm">Personal</Badge>
          <button type="button" class="step" onclick={() => ticked++}>
            Tick a step
          </button>
        </div>
      </Card>
    {/each}
  </ul>
  <p class="v3-muted">Open: {open}. Steps ticked from a card: {ticked}.</p>
  <div class="grid">
    <Card size="sm">
      <strong>Outlined</strong>
      <span class="v3-muted">The default: the page with a hairline.</span>
    </Card>
    <Card size="sm" variant="filled">
      <strong>Filled</strong>
      <span class="v3-muted">variant="filled": a gray fill, no line.</span>
    </Card>
    <Card size="sm" variant="elevated">
      <strong>Elevated</strong>
      <span class="v3-muted">variant="elevated": lifted by a shadow.</span>
    </Card>
  </div>
  <div class="grid">
    <Card size="sm">
      <strong>Static card</strong>
      <span class="v3-muted">No onclick or href: a plain surface.</span>
    </Card>
    <Card size="sm" label="Docs" href="#docs">
      <strong>Link card</strong>
      <span class="v3-muted">With href, size sm.</span>
    </Card>
    <Card size="sm" muted label="Order the hinges" onclick={() => {}}>
      <strong>Muted card</strong>
      <span class="v3-muted">Done work that stays in view: muted.</span>
    </Card>
  </div>
</Section>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--mica-space-3);
    margin: 0 0 var(--mica-space-3);
    padding: 0;
  }
  .top {
    display: flex;
    gap: 10px;
    align-items: flex-start;
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .text span {
    color: var(--mica-on-surface-variant);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mica-space-2);
  }
  .step {
    height: 28px;
    padding: 0 var(--mica-space-2);
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: none;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    cursor: pointer;
  }
  .step:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .step:focus-visible {
    outline: var(--mica-focus-outline);
  }
</style>
