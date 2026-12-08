<script lang="ts">
  import {
    HistoryStrip,
    IconChip,
    addDays,
    fromISODate,
    toISODate,
    type MonthDay,
  } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  // Made-up habits: reading most days, journaling on weekdays only.
  const habits = [
    { name: "Read 20 minutes", icon: "book", color: "blue", weekdays: false },
    { name: "Journal", icon: "pen", color: "purple", weekdays: true },
  ] as const;
  const log = $state<Record<string, Record<string, MonthDay>>>({});
  habits.forEach((habit, h) => {
    log[habit.name] = {};
    for (let i = 0; i < 371; i++) {
      const n = (i * 7919 + h * 31) % 10;
      log[habit.name]![addDays(today, -i)] =
        n < 6 ? "done" : n < 7 ? "some" : n < 8 ? "skipped" : "empty";
    }
  });
  function dayOf(habit: (typeof habits)[number], date: string): MonthDay {
    const weekday = fromISODate(date)!.getDay();
    if (habit.weekdays && (weekday === 0 || weekday === 6)) return "off";
    return log[habit.name]![date] ?? "empty";
  }
  const cycle: MonthDay[] = ["empty", "some", "done", "skipped"];
</script>

<Section
  title="HistoryStrip"
  note="A row of days, a week to a group, as many weeks as fit (or a set number). Click a day, or move with the arrow keys and press Enter, to change it. show=&quot;months&quot; draws just the month names, for a column header over strips of the same width."
>
  <div class="rows">
    <span></span>
    <HistoryStrip label="Months" day={() => "empty"} {today} show="months" />
    {#each habits as habit (habit.name)}
      <span class="name">
        <IconChip icon={habit.icon} color={habit.color} size="sm" />
        {habit.name}
      </span>
      <HistoryStrip
        label="{habit.name}, recent weeks"
        day={(date) => dayOf(habit, date)}
        {today}
        color={habit.color}
        onselect={(date) => {
          const now = log[habit.name]![date] ?? "empty";
          log[habit.name]![date] =
            cycle[(cycle.indexOf(now) + 1) % cycle.length]!;
        }}
      />
    {/each}
  </div>
</Section>

<style>
  .rows {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--mica-space-3) var(--mica-space-4);
    align-items: center;
  }
  .name {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    white-space: nowrap;
  }
</style>
