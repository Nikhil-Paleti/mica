<script lang="ts">
  import { ProgressCount } from "../../src";
  import Section from "./Section.svelte";
</script>

<Section
  title="ProgressCount"
  note="Sub-task progress: short on rows, in words on cards, green when all are done."
>
  <div class="v3-row">
    <ProgressCount value={1} max={3} label="Sub-tasks of WRK-4" />
    <ProgressCount value={3} max={3} label="Sub-tasks of PER-6" />
    <div style="width: 220px; display: flex">
      <ProgressCount
        value={2}
        max={5}
        label="Sub-tasks of WRK-8"
        format="long"
        width="fill"
      />
    </div>
  </div>
</Section>
