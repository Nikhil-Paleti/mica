<script lang="ts">
  import { Stat, WeekdayBars } from "../../src";
  import Section from "./Section.svelte";

  // Share of each weekday a made-up habit was done, Sunday first.
  const values = [0.42, 0.91, 0.86, 0.88, 0.79, 0.64, 0.35];
</script>

<Section
  title="WeekdayBars"
  note="How something went on each day of the week: a bar per weekday from 0 to 1, its value written over it. Set beside Stats in a habit's panel; a day with nothing due is drawn empty with a dash."
>
  <div class="stack">
    <div class="stats">
      <Stat label="Streak" value="23" unit="days" />
      <Stat label="Best" value="41" unit="days" />
      <Stat label="This year" value="71%" />
    </div>
    <WeekdayBars
      label="Read 20 minutes, done by weekday"
      {values}
      color="blue"
    />
    <WeekdayBars
      label="Journal, done by weekday"
      values={[null, 0.8, 0.7, 0.9, 0.6, 0.75, null]}
      color="purple"
      height={40}
    />
  </div>
</Section>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-6);
    max-width: 420px;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--mica-space-4);
  }
</style>
