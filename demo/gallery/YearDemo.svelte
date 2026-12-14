<script lang="ts">
  import { YearGrid, addDays, toISODate, type DayLevel } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  // A made-up year of practice: minutes against a 40-minute goal, a few
  // rest days. The level is the share of the goal, so the green deepens.
  const minutes = $state<Record<string, number | "rest">>({});
  for (let i = 0; i < 365; i++) {
    const n = (i * 7919) % 10;
    minutes[addDays(today, -i)] = n === 7 ? "rest" : n * 6;
  }
  const level = (date: string): DayLevel => {
    const m = minutes[date] ?? 0;
    return m === "rest" ? "rest" : Math.min(1, m / 40);
  };
  const steps: (number | "rest")[] = [0, 10, 20, 30, 40, "rest"];
</script>

<Section
  title="YearGrid"
  note="Each day's level from 0 to 1 deepens the color; rest days are hatched. describeDay writes each day's name. Click a day, or move with the arrow keys and press Enter, to change it."
>
  <YearGrid
    label="Practice, the last year"
    day={level}
    {today}
    color="green"
    describeDay={(day) =>
      `${day.date}: ${
        minutes[day.date] === "rest"
          ? "rest day"
          : `${minutes[day.date] ?? 0} of 40 minutes`
      }`}
    onselect={(date) => {
      const now = minutes[date] ?? 0;
      const at = steps.indexOf(now);
      minutes[date] = steps[(at + 1) % steps.length]!;
    }}
  />
</Section>
