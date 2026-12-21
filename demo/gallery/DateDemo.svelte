<script lang="ts">
  import { DateField, TimeField } from "../../src";
  import Section from "./Section.svelte";

  let due = $state<string | undefined>();
  let start = $state<string | undefined>("09:30");
  let end = $state<string | undefined>();
</script>

<Section
  title="DateField and TimeField"
  note="Type each part of a time: hour, minutes, then A or P. Arrows on the minutes step 15."
>
  <div class="v3-row" style="align-items: end">
    <div style="width: 200px">
      <DateField label="Due date" bind:value={due} warnPast />
    </div>
    <div style="width: 160px">
      <TimeField label="Start" bind:value={start} />
    </div>
    <div style="width: 160px">
      <TimeField label="End" bind:value={end} />
    </div>
    <span class="v3-muted">
      due {due ?? "none"} · start {start ?? "none"} · end {end ?? "none"}
    </span>
  </div>
</Section>
