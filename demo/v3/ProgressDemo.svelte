<script lang="ts">
  import { ProgressBar, ProgressRing } from "../../src";
  import Section from "./Section.svelte";

  let value = $state(64);
</script>

<Section title="Progress">
  <div class="v3-stack">
    <ProgressBar {value} label="Project progress" />
    <ProgressBar value={3} max={8} label="Checklist" size="sm" color="green" />
    <div class="v3-row">
      <ProgressRing {value} label="Project progress" />
      <ProgressRing {value} size={20} color="purple" label="Cycle" />
      <ProgressRing value={100} size={28} color="green" label="Done" />
      <label class="v3-muted">
        <input type="range" min="0" max="100" bind:value />
        {value}%
      </label>
    </div>
  </div>
</Section>
