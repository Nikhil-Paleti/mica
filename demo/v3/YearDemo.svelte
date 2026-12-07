<script lang="ts">
  import { YearGrid, addDays, toISODate, type YearDay } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  // A made-up year of reading: most days done, some partly, a few skipped.
  const log = $state<Record<string, YearDay>>({});
  for (let i = 0; i < 365; i++) {
    const n = (i * 7919) % 10;
    log[addDays(today, -i)] =
      n < 5 ? "done" : n < 7 ? "some" : n < 8 ? "skipped" : "empty";
  }
  const cycle: YearDay[] = ["empty", "some", "done", "skipped"];
</script>

<Section
  title="YearGrid"
  note="Click a day, or move with the arrow keys and press Enter, to change it."
>
  <YearGrid
    label="Reading, the last year"
    day={(date) => log[date] ?? "empty"}
    {today}
    color="green"
    onselect={(date) => {
      const now = log[date] ?? "empty";
      log[date] = cycle[(cycle.indexOf(now) + 1) % cycle.length]!;
    }}
  />
</Section>
