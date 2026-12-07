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
</script>

<Section
  title="DayStrip"
  note="A week of days to pick one from; arrows step back through weeks. Each day's ring has a segment per thing due, filled in its color when done. Days after today can't be picked."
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
  </div>
</Section>

<style>
  .strip {
    max-width: 400px;
  }
</style>
