<script lang="ts">
  import { ParentLine } from "../../src";
  import Section from "./Section.svelte";

  let opened = $state("nothing yet");
</script>

<Section
  title="ParentLine"
  note="On a sub-task shown away from its parent. Long titles are cut; hover shows all of it."
>
  <div class="v3-stack">
    <div class="v3-row">
      <span>Book the venue for the launch party</span>
      <ParentLine
        tag="OPS-3"
        title="Plan the launch event"
        onclick={() => (opened = "OPS-3")}
      />
    </div>
    <div class="v3-row">
      <span>Fix the broken links in the setup steps</span>
      <ParentLine
        tag="ENG-4"
        title="Draft the onboarding guide and share it with the team"
        maxWidth={200}
        onclick={() => (opened = "ENG-4")}
      />
    </div>
    <span class="v3-muted">opened: {opened}</span>
  </div>
</Section>
