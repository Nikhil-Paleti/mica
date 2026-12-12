<script lang="ts">
  import { EstimateBar, formatDuration } from "../../src";
  import Section from "./Section.svelte";

  const rows = [
    { name: "Write the quarterly plan", value: 70, estimate: 120 },
    { name: "Review the onboarding flow", value: 150, estimate: 120 },
    { name: "Fix the export bug", value: 25, estimate: 30, color: "teal" },
    { name: "Read the design notes", value: 45 },
  ];
</script>

<Section
  title="EstimateBar"
  note="Time spent against an estimate, small enough for a row. The overrun takes the danger color with a tick at the estimate; with no estimate the bar is an outline. It draws on the same track as CapacityMeter."
>
  <div class="rows">
    {#each rows as row (row.name)}
      <div class="row">
        <span class="name">{row.name}</span>
        <EstimateBar
          label="Time on {row.name}"
          value={row.value}
          estimate={row.estimate}
          color={row.color}
          format={formatDuration}
        />
      </div>
    {/each}
    <div class="row">
      <span class="name">Bar alone</span>
      <EstimateBar label="Time" value={50} estimate={60} text={false} />
    </div>
  </div>
</Section>

<style>
  .rows {
    display: flex;
    flex-direction: column;
    max-width: 480px;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mica-space-3);
    min-height: 40px;
    border-bottom: var(--mica-line-width) solid var(--mica-line);
  }
  .name {
    min-width: 0;
    overflow: hidden;
    color: var(--mica-text);
    font: var(--mica-type-body);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
