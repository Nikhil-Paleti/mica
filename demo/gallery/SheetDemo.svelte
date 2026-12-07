<script lang="ts">
  import { Badge, Button, Sheet, TextField } from "../../src";
  import Section from "./Section.svelte";

  let modalOpen = $state(false);
  let sideOpen = $state(false);
  let wideOpen = $state(false);
  let title = $state("Opaque issue panel");
</script>

<Section
  title="Sheet"
  note="A Panel that slides in from the right over the page. Below 640px it takes the whole screen and slides up; fullscreenBelow moves that point to where an app's own phone layout starts. Not modal: the page stays usable beside it."
>
  <div class="v3-row">
    <Button onclick={() => (modalOpen = true)}>Open sheet</Button>
    <Button variant="ghost" onclick={() => (sideOpen = !sideOpen)}>
      {sideOpen ? "Close" : "Open"} beside the page
    </Button>
    <Button variant="ghost" onclick={() => (wideOpen = true)}>
      Full screen below 760px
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

<Sheet
  bind:open={wideOpen}
  title="Full screen below 760px"
  fullscreenBelow={760}
>
  <p>Narrow the window under 760px and this sheet fills it.</p>
</Sheet>
