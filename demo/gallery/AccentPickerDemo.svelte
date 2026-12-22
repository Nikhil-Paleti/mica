<script lang="ts">
  import "../../src/accents.css";
  import { AccentPicker, type Accent } from "../../src";
  import Section from "./Section.svelte";

  let personal = $state<Accent>("green");
  let work = $state<Accent>("blue");
</script>

<Section
  title="AccentPicker"
  note="For an app's settings: mica's eight accents, each in its own color. It reports the choice; the app applies it and remembers it, for the whole app or one per workspace, as here."
>
  <div class="v3-stack">
    <AccentPicker label="Personal" bind:value={personal} />
    <AccentPicker
      label="Work"
      description="The app takes this color while Work is open."
      bind:value={work}
    />
    <AccentPicker label="Set by your team" value="violet" disabled />
    <span class="v3-muted">Personal {personal}, work {work}</span>
  </div>
</Section>
