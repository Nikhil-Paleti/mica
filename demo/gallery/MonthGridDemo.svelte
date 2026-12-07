<script lang="ts">
  import { MonthGrid, toISODate, type MonthDay } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  // A made-up month: weekends off, most days done, a skip and a partial.
  function day(date: string): MonthDay {
    const d = new Date(date);
    const n = Number(date.slice(8));
    if (d.getUTCDay() === 0) return "off";
    if (n % 9 === 0) return "skipped";
    if (n % 7 === 0) return "some";
    return n % 5 === 0 ? "empty" : "done";
  }
  let picked = $state("none");
</script>

<Section
  title="MonthGrid"
  note="A month of days showing how each went: done in the color, partly done, skipped (hatched), missed, or nothing due. Today has a ring; days after it are faded. With onselect the days are buttons, moved between with the arrow keys."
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
