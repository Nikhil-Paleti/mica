<script lang="ts">
  import { CapacityMeter, formatDuration } from "../../src";
  import Section from "./Section.svelte";
</script>

<Section
  title="CapacityMeter"
  note="Used, planned and a limit on one bar: the used part solid, the rest of the plan light, and anything past the limit in the danger color with a tick at the limit. With no limit set the bar is an outline."
>
  <div class="v3-stack wide">
    <CapacityMeter
      label="Work this week"
      value={1210}
      planned={2050}
      limit={2400}
      format={formatDuration}
    />
    <CapacityMeter
      label="Work last week"
      value={2650}
      planned={2830}
      limit={2400}
      format={formatDuration}
    />
    <CapacityMeter
      label="Personal this week"
      value={330}
      limit={840}
      color="teal"
      format={formatDuration}
    />
    <CapacityMeter label="Side projects" value={95} format={formatDuration} />
    <div class="sidebar">
      <CapacityMeter
        size="sm"
        label="Work"
        value={2650}
        limit={2400}
        format={formatDuration}
      />
      <CapacityMeter
        size="sm"
        label="Personal"
        value={330}
        planned={600}
        limit={840}
        color="teal"
        format={formatDuration}
      />
      <CapacityMeter
        size="sm"
        label="Side"
        value={0}
        labels={{ unset: "Set hours" }}
      />
    </div>
  </div>
</Section>

<style>
  .wide {
    max-width: 480px;
  }
  .sidebar {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-3);
    width: 220px;
    padding: var(--mica-space-3);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
</style>
