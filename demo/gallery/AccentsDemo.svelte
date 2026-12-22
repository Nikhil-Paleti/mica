<script lang="ts">
  import "../../src/accents.css";
  import { Button, RadioGroup, Switch, accents } from "../../src";
  import Section from "./Section.svelte";

  const options = ["none", ...accents].map((value) => ({
    value,
    label: value[0]!.toUpperCase() + value.slice(1),
  }));
  let accent = $state("none");
  let on = $state(true);

  // On <html>, so the whole page takes it, until you leave this page.
  $effect(() => {
    if (accent === "none") return;
    document.documentElement.dataset.micaAccent = accent;
    return () => delete document.documentElement.dataset.micaAccent;
  });
</script>

<Section
  title="Accents"
  note="Eight ready-made colors in mica/accents.css, each with a faintly tinted page. Pick one and this whole page takes it, in light and dark. None is mica's own blue on white."
>
  <div class="v3-stack">
    <RadioGroup
      label="Accent"
      orientation="horizontal"
      {options}
      bind:value={accent}
    />
    <div class="v3-row">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Switch bind:checked={on}>Reminders</Switch>
    </div>
  </div>
</Section>
