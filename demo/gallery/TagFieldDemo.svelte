<script lang="ts">
  import { TagField } from "../../src";
  import Section from "./Section.svelte";

  let terms = $state(["rover", "lidar", "soft gripper"]);
  let times = $state(["07:00", "12:30"]);
</script>

<Section
  title="TagField"
  note="A field that holds several values as tags. Enter or a comma adds what's typed (pasted text with commas becomes several), leaving the field adds it too, and doubles are skipped. Each tag's button is named “Remove rover”. Backspace in an empty field steps onto the last tag; Backspace again removes it."
>
  <div class="v3-stack">
    <div class="field">
      <TagField
        label="Watch terms"
        bind:values={terms}
        placeholder="servo"
        description="Press Enter after each term."
        normalize={(v) => v.toLowerCase()}
      />
    </div>
    <div class="field">
      <TagField
        label="Digest times"
        bind:values={times}
        placeholder="18:00"
        mono
        size="sm"
      />
    </div>
    <div class="field">
      <TagField label="Topics" placeholder="robotics" error="Add a topic" />
    </div>
  </div>
</Section>

<style>
  .field {
    min-width: 0;
    max-width: 420px;
  }
</style>
