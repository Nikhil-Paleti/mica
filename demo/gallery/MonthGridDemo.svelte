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
  let skipped = $state<string[]>([]);
  const skippable = (date: string): DayLevel =>
    skipped.includes(date) ? "rest" : day(date);
</script>

<Section
  title="MonthGrid"
  note="A month of days and their levels: full in the color, partial lighter, rest (hatched), nothing, or not counted (null). Today has a ring; days after it are faded. With onselect the days are buttons, moved between with the arrow keys. onalternate adds a second action, here skip: Alt-click, Alt+Enter, or a long press on a touch screen."
>
  <div class="v3-stack">
    <div class="grids">
      <MonthGrid
        label="Read 20 pages"
        day={skippable}
        color="purple"
        onselect={(d) => (picked = d)}
        onalternate={(d) =>
          (skipped = skipped.includes(d)
            ? skipped.filter((s) => s !== d)
            : [...skipped, d])}
        alternateLabel="Skip"
      />
      <MonthGrid label="Drink water" {day} color="amber" weekStart={0} />
    </div>
    <span class="v3-muted">Pressed: {picked}. Skipped: {skipped.length}</span>
  </div>
</Section>

<style>
  .grids {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 320px));
    gap: var(--mica-space-6);
  }
</style>
