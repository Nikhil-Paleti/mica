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
      <span>get a new print of the letter from the dmv</span>
      <ParentLine
        tag="PER-3"
        title="Visit DMV to get photo taken"
        onclick={() => (opened = "PER-3")}
      />
    </div>
    <div class="v3-row">
      <span>Fix shared-memory bank conflicts</span>
      <ParentLine
        tag="WRK-4"
        title="Profile the decoder kernel and write up where the time goes"
        maxWidth={200}
        onclick={() => (opened = "WRK-4")}
      />
    </div>
    <span class="v3-muted">opened: {opened}</span>
  </div>
</Section>
