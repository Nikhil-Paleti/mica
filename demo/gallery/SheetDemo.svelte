<script lang="ts">
  import { Badge, Button, Sheet, TextField } from "../../src";
  import Section from "./Section.svelte";

  let modalOpen = $state(false);
  let sideOpen = $state(false);
  let wideOpen = $state(false);
  let detailsOpen = $state(false);
  let moreOpen = $state(false);
  const details = [
    ["Status", "In progress"],
    ["Priority", "High"],
    ["Due", "Friday, January 15"],
    ["Project", "Website redesign"],
  ];
  const history = Array.from({ length: 14 }, (_, i) => `Change ${14 - i}`);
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

<Section
  title="Bottom sheet"
  note="With bottom, a phone gets a sheet as tall as its content: half the screen at first, the rest by dragging or pressing the handle. Drag it down to close. On wider screens it is the same side sheet as above, or a SidePanel docked in a SplitView, which takes bottom too."
>
  <div class="v3-row">
    <Button onclick={() => (detailsOpen = true)}>Details</Button>
    <Button variant="ghost" onclick={() => (moreOpen = true)}>
      More than half a screen
    </Button>
  </div>
</Section>

{#snippet facts()}
  <dl>
    {#each details as [name, value] (name)}
      <dt>{name}</dt>
      <dd>{value}</dd>
    {/each}
  </dl>
{/snippet}

<Sheet bind:open={detailsOpen} bottom title="Details">
  {@render facts()}
</Sheet>

<Sheet bind:open={moreOpen} bottom title="Details and history">
  <div class="v3-stack">
    {@render facts()}
    {#each history as change (change)}<p>{change}</p>{/each}
  </div>
</Sheet>

<Sheet bind:open={modalOpen} title="ENG-41 {title}">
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

<Sheet bind:open={sideOpen} title="ENG-42 Glass dropdowns" modal={false}>
  <p>The list behind stays scrollable and clickable.</p>
</Sheet>

<Sheet
  bind:open={wideOpen}
  title="Full screen below 760px"
  fullscreenBelow={760}
>
  <p>Narrow the window under 760px and this sheet fills it.</p>
</Sheet>

<style>
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--mica-space-3) var(--mica-space-6);
  }
  dt {
    color: var(--mica-on-surface-variant);
  }
  dd {
    margin: 0;
  }
</style>
