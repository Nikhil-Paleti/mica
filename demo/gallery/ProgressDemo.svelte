<script lang="ts">
  import { ProgressBar, ProgressRing, Slider } from "../../src";
  import Section from "./Section.svelte";

  let value = $state(64);
  let reads = $state(2);
  let skipped = $state(false);
</script>

<Section title="Progress">
  <div class="v3-stack">
    <ProgressBar {value} label="Project progress" />
    <ProgressBar value={3} max={8} label="Checklist" size="sm" color="green" />
    <div class="v3-row">
      <ProgressRing {value} label="Project progress" />
      <ProgressRing {value} size={20} color="purple" label="Cycle" />
      <ProgressRing value={100} size={28} color="green" label="Done" />
      <span style="display: flex; width: 160px">
        <Slider label="Progress" size="sm" bind:value />
      </span>
      <span class="v3-muted">{value}%</span>
    </div>
    <div class="v3-row">
      <ProgressRing
        value={reads}
        max={3}
        size={36}
        color={skipped ? "gray" : "green"}
        label="Read, {reads} of 3 today"
        longPressLabel="Skip today"
        onpress={() => {
          skipped = false;
          reads = reads >= 3 ? 0 : reads + 1;
        }}
        onlongpress={() => (skipped = !skipped)}
      >
        {skipped ? "–" : reads}
      </ProgressRing>
      <span class="v3-muted">
        Tap to add one, hold (or Shift+Enter) to skip{skipped
          ? ": skipped today"
          : ""}
      </span>
    </div>
  </div>
</Section>
