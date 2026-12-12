<script lang="ts">
  import { Sparkbars, Stat } from "../../src";
  import Section from "./Section.svelte";

  const weeks = [120, 200, 150, 260, 180, 90, 210, 250];
  const budget = [1900, 2300, 2650, 2100, 2500, 1800, 2200, 2700];
  const quiet = [180, 90, 120, 60, 30, 0, 45, 0];
  const hours = (m: number) => `${Math.round(m / 6) / 10} hours`;
</script>

<Section
  title="Sparkbars"
  note="A tiny column chart for a trend beside a number: about eight bars, the last (now) in the color, the rest gray or a pale tint. With a limit, bars over it take the danger color and a faint line marks the limit. Screen readers hear the label, the limit and every value."
>
  <div class="v3-stack">
    <div class="v3-row">
      <Sparkbars
        values={weeks}
        label="Last 8 weeks"
        format={hours}
        color="blue"
      />
      <Sparkbars
        values={quiet}
        label="Last 8 weeks"
        format={hours}
        color="purple"
      />
      <Sparkbars values={[3, 5, 2, 6, 4, 7, 5]} label="Visits, last 7 days" />
      <Sparkbars
        values={budget}
        label="Work, last 8 weeks"
        format={hours}
        limit={2400}
        height={32}
      />
    </div>
    <div class="stat">
      <Stat label="This week" value="4h 10m" detail="Last 8 weeks: 24h" />
      <Sparkbars
        values={weeks}
        label="Last 8 weeks"
        format={hours}
        color="teal"
        tone="tint"
        height={36}
        barWidth={8}
      />
    </div>
  </div>
</Section>

<style>
  .stat {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--mica-space-4);
    max-width: 360px;
    padding: var(--mica-space-4);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-label-teal-soft);
  }
</style>
