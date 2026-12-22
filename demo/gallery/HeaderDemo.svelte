<script lang="ts">
  import {
    Button,
    Icon,
    PageHeader,
    SegmentedControl,
    Subhead,
  } from "../../src";
  import Section from "./Section.svelte";

  let view = $state("list");
</script>

<Section
  title="PageHeader and Subhead"
  note="Actions: view controls first, the page's New X last. The large size suits a page set in a Panel."
>
  <div class="v3-stack">
    <PageHeader
      title="Website redesign"
      breadcrumb={[
        { label: "Work", href: "#top" },
        { label: "Projects", href: "#top" },
      ]}
      description="Due Jan 15 · 12 of 31 issues done"
    >
      {#snippet actions()}
        <SegmentedControl
          label="View"
          size="sm"
          options={[
            { value: "list", label: "List" },
            { value: "board", label: "Board" },
          ]}
          bind:value={view}
        />
        <Button size="sm" shortcut="C">New issue</Button>
      {/snippet}
    </PageHeader>
    <PageHeader title="Today" description="Sunday, December 20" size="lg">
      {#snippet actions()}
        <Button size="sm">New task</Button>
      {/snippet}
    </PageHeader>
    <Subhead title="In progress" count={4}>
      {#snippet actions()}
        <Button size="sm" variant="ghost">Sort</Button>
      {/snippet}
    </Subhead>
  </div>
</Section>

<Section
  title="Back"
  note="A page opened from another gets a back button: an address or a function. Keep to two icon buttons on the right, as Material asks."
>
  <div class="v3-stack">
    <PageHeader title="What the site visit changed" back="#top">
      {#snippet actions()}{@render icons()}{/snippet}
    </PageHeader>
    <PageHeader
      title="What the site visit changed"
      description="Backyard studio"
      size="lg"
      back="#top"
    >
      {#snippet actions()}{@render icons()}{/snippet}
    </PageHeader>
  </div>
</Section>

{#snippet icons()}
  <Button variant="ghost" label="Previous">
    {#snippet icon()}<Icon name="chevron-left" />{/snippet}
  </Button>
  <Button variant="ghost" label="Next">
    {#snippet icon()}<Icon name="chevron-right" />{/snippet}
  </Button>
{/snippet}
