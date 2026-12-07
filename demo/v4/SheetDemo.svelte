<script lang="ts">
  import { Badge, Button, Sheet, TextField } from "../../src";
  import Section from "../v3/Section.svelte";

  let modalOpen = $state(false);
  let sideOpen = $state(false);
  let title = $state("Opaque issue panel");
</script>

<Section
  title="Sheet"
  note="A Panel that slides in from the right over the page. Below 640px it takes the whole screen and slides up. Not modal: the page stays usable beside it."
>
  <div class="v3-row">
    <Button onclick={() => (modalOpen = true)}>Open sheet</Button>
    <Button variant="ghost" onclick={() => (sideOpen = !sideOpen)}>
      {sideOpen ? "Close" : "Open"} beside the page
    </Button>
  </div>
</Section>

<Sheet bind:open={modalOpen} title="WRK-41 {title}">
  {#snippet actions()}<Badge color="red">Bug</Badge>{/snippet}
  <div class="v3-stack">
    <TextField label="Title" bind:value={title} />
    <TextField
      label="Description"
      multiline
      value="Panels sit on a solid surface so nothing bleeds through."
    />
  </div>
  {#snippet footer()}
    <Button variant="ghost" onclick={() => (modalOpen = false)}>Cancel</Button>
    <Button variant="primary" onclick={() => (modalOpen = false)}>Save</Button>
  {/snippet}
</Sheet>

<Sheet bind:open={sideOpen} title="WRK-42 Glass dropdowns" modal={false}>
  <p>The list behind stays scrollable and clickable.</p>
</Sheet>
