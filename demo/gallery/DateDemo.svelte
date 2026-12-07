<script lang="ts">
  import { DateField, TimeField } from "../../src";
  import Section from "./Section.svelte";

  let due = $state<string | undefined>();
  let start = $state<string | undefined>("09:30");
</script>

<Section
  title="DateField and TimeField"
  note="Times read “9”, “930” or “9:30 pm”; arrows step 15 minutes."
>
  <div class="v3-row" style="align-items: end">
    <div style="width: 200px">
      <DateField label="Due date" bind:value={due} warnPast />
    </div>
    <div style="width: 140px">
      <TimeField label="Start" bind:value={start} />
    </div>
    <span class="v3-muted">due {due ?? "none"} · start {start ?? "none"}</span>
  </div>
</Section>
