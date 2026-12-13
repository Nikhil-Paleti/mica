<script lang="ts">
  import { MonthGrid, toISODate, type DayLevel } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  // A made-up month: Sundays don't count, most days full, a rest day and a
  // partial one.
  function day(date: string): DayLevel {
    const d = new Date(date);
    const n = Number(date.slice(8));
    if (d.getUTCDay() === 0) return null;
    if (n % 9 === 0) return "rest";
    if (n % 7 === 0) return 0.5;
    return n % 5 === 0 ? 0 : 1;
  }
  let picked = $state("none");
</script>

<Section
  title="MonthGrid"
  note="A month of days and their levels: full in the color, partial lighter, rest (hatched), nothing, or not counted (null). Today has a ring; days after it are faded. With onselect the days are buttons, moved between with the arrow keys."
>
  <div class="v3-stack">
    <div class="grids">
      <MonthGrid
        label="Read 20 pages"
        {day}
        color="purple"
        onselect={(d) => (picked = d)}
      />
      <MonthGrid label="Drink water" {day} color="amber" weekStart={0} />
    </div>
    <span class="v3-muted">Pressed: {picked}</span>
  </div>
</Section>

<style>
  .grids {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 320px));
    gap: var(--mica-space-6);
  }
</style>
