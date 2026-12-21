<script lang="ts">
  import {
    MonthGrid,
    addDays,
    toISODate,
    type DayLevel,
    type MonthGridItem,
  } from "../../src";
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

  // A month calendar: things on days, as chips.
  const things: Record<string, MonthGridItem[]> = {
    [today]: [
      { id: "a", title: "Design review", color: "red" },
      { id: "b", title: "Write the brief" },
      { id: "c", title: "Dentist check-up", color: "teal" },
      { id: "d", title: "Pay rent" },
      { id: "e", title: "Call the bank" },
    ],
    [addDays(today, 1)]: [{ id: "f", title: "Team lunch", color: "blue" }],
    [addDays(today, 3)]: [
      { id: "g", title: "Morning run", color: "green" },
      { id: "h", title: "Renew car insurance" },
    ],
    [addDays(today, -2)]: [{ id: "i", title: "Read last year's brief" }],
  };
  let opened = $state("none");
</script>

<Section
  title="MonthGrid"
  note="A month of days and their levels: full in the color, partial lighter, rest (hatched), nothing, or not counted (null). Today has a ring; days after it are faded. With onselect the days are buttons, moved between with the arrow keys. onalternate adds a second action, here skip: Alt-click, Alt+Enter, or a long press on a touch screen. With items the days grow into boxes with chips, for a month calendar: a full day ends in +2, and on a narrow screen the chips become bars."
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
    <MonthGrid
      label="Calendar"
      items={(date) => things[date] ?? []}
      max=""
      onselect={(d) => (picked = d)}
      onopen={(item) => (opened = item.title)}
    />
    <span class="v3-muted">Opened: {opened}</span>
  </div>
</Section>

<style>
  .grids {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 320px));
    gap: var(--mica-space-6);
  }
</style>
