<script lang="ts">
  import "../../src/accents.css";
  import { Button, RadioGroup, Switch, accents } from "../../src";
  import Section from "./Section.svelte";

  const options = accents.map((value) => ({
    value,
    label: value[0]!.toUpperCase() + value.slice(1),
  }));
  // None until you pick one, so the page opens in mica's own colors.
  let accent = $state("");
  let on = $state(true);

  // On <html>, so the whole page takes it, until you leave this page.
  $effect(() => {
    if (!accent) return;
    document.documentElement.dataset.micaAccent = accent;
    return () => delete document.documentElement.dataset.micaAccent;
  });
</script>

<Section
  title="Accents"
  note="Eight ready-made colors in mica/accents.css, each made by Material's default scheme. Pick one and this whole page takes it, on pure white in light and pure black in dark, with plain grays. Without one, mica's own colors stay."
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
