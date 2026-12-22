<script lang="ts">
  import "../../src/accents.css";
  import { AccentPicker, Button, Switch, type Accent } from "../../src";
  import Section from "./Section.svelte";

  let accent = $state<Accent>("blue");
  let on = $state(true);

  // On <html>, so the whole page takes it, until you leave this page.
  $effect(() => {
    document.documentElement.dataset.micaAccent = accent;
    return () => delete document.documentElement.dataset.micaAccent;
  });
</script>

<Section
  title="Accents"
  note="Eight ready-made colors in mica/accents.css, each made by Material's default scheme. Pick one and this whole page takes it, in light and dark. Blue is mica's own."
>
  <div class="v3-stack">
    <AccentPicker label="Accent" bind:value={accent} />
    <div class="v3-row">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Switch bind:checked={on}>Reminders</Switch>
    </div>
  </div>
</Section>
