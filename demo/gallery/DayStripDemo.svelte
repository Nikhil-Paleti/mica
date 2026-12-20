<script lang="ts">
  import { DayStrip, toISODate, addDays, type DayMark } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  const habits = ["purple", "orange", "blue"];
  // A made-up history: older days mostly done, today partly.
  function marks(date: string): DayMark[] {
    const n = Number(date.slice(8));
    return habits.map((color, i) => ({
      color,
      done: date < today ? (n + i) % 4 !== 0 : date === today && i === 0,
    }));
  }
  let value = $state(today);

  // Things to plan: drag one onto a day of the planning strip.
  let plan = $state([
    {
      id: "a",
      title: "Write the report",
      day: undefined as string | undefined,
    },
    { id: "b", title: "Call the bank", day: undefined as string | undefined },
  ]);
  let planDay = $state(today);
  const type = "text/x-plan-item";
</script>

<Section
  title="DayStrip"
  note="A week of days to pick one from; arrows step back through weeks. Each day's ring has a segment per thing due, filled in its color when done. Days after today can't be picked unless max is &quot;&quot;. With ondropday, days take things dragged onto them: drag a chip onto the third strip to plan it."
>
  <div class="v3-stack">
    <div class="strip">
      <DayStrip label="Day" bind:value {marks} />
    </div>
    <span class="v3-muted">
      Chosen: {value}{value === today ? " (today)" : ""}
    </span>
    <div class="strip">
      <DayStrip
        label="Day"
        weekStart={0}
        value={addDays(today, -1)}
        marks={(d) => [{ color: "green", done: d < today }]}
      />
    </div>
    <div class="strip">
      <DayStrip
        label="Plan day"
        max=""
        bind:value={planDay}
        marks={(d) =>
          plan.filter((p) => p.day === d).map(() => ({ done: false }))}
        canDrop={(event) => !!event.dataTransfer?.types.includes(type)}
        ondropday={(day, event) => {
          const id = event.dataTransfer?.getData(type);
          const item = plan.find((p) => p.id === id);
          if (item) item.day = day;
        }}
      />
    </div>
    <div class="v3-row">
      {#each plan as item (item.id)}
        <span
          class="chip"
          role="listitem"
          draggable="true"
          ondragstart={(event) => {
            event.dataTransfer?.setData(type, item.id);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
          }}
        >
          {item.title}<span class="v3-muted">{item.day ?? "no day"}</span>
        </span>
      {/each}
    </div>
  </div>
</Section>

<style>
  .chip {
    display: inline-flex;
    gap: var(--mica-space-2);
    padding: var(--mica-space-1) var(--mica-space-2);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    font: var(--mica-type-small);
    cursor: grab;
  }
  .strip {
    max-width: 400px;
  }
</style>
