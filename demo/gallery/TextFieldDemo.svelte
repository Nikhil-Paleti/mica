<script lang="ts">
  import { Button, Checkbox, TextField } from "../../src";
  import Section from "./Section.svelte";

  let title = $state("");
  let query = $state("");
  let notes = $state("");
  let heading = $state("What the site visit changed about the shed");
  let items = $state([
    "Mark the new corner posts",
    "Ask the neighbor whether the drain along the fence is shared, and who pays when it needs work",
    "Order gravel",
  ]);
  let titleField: HTMLInputElement | HTMLTextAreaElement | null = $state(null);
</script>

<Section
  title="TextField"
  note="Empty, filled, with icon and end slot, description, error, mono, sizes, disabled and multiline. bind:ref gives the input, here to focus and select it."
>
  <div class="fields">
    <TextField
      label="Title"
      placeholder="Issue title"
      bind:value={title}
      bind:ref={titleField}
    />
    <div>
      <Button
        size="sm"
        variant="secondary"
        onclick={() => {
          titleField?.focus();
          titleField?.select();
        }}
      >
        Focus the title
      </Button>
    </div>
    <TextField label="Filled" value="Opaque issue panel" />
    <TextField
      label="Search"
      hideLabel
      type="search"
      placeholder="Search issues"
      bind:value={query}
    >
      {#snippet icon()}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
      {/snippet}
      {#snippet end()}<kbd>/</kbd>{/snippet}
    </TextField>
    <TextField label="Estimate" type="number" value="3" description="In points">
      {#snippet end()}pts{/snippet}
    </TextField>
    <TextField label="Required" required value="" error="Add a title" />
    <TextField
      label="Key"
      mono
      value="WRK"
      maxlength={4}
      description="Two to four letters, used in ids like WRK-12"
    />
    <TextField label="Small" size="sm" value="Small" />
    <TextField label="Large (touch)" size="lg" value="Large" />
    <TextField label="Disabled" value="Read only here" disabled />
    <TextField
      label="Notes"
      multiline
      bind:value={notes}
      placeholder="Anything else"
      description="Markdown works"
    />
  </div>
</Section>

<Section
  title="Quiet, and growing with its text"
  note="quiet reads as the text around it until you point at it or focus it. multiline with grow starts at one row and wraps, so nothing is cut off. Both together make a page's title or a list you edit in place."
>
  <div class="page">
    <div class="heading">
      <TextField
        label="Title"
        hideLabel
        quiet
        multiline
        grow
        bind:value={heading}
      />
    </div>
    {#each items, i (i)}
      <div class="item">
        <Checkbox aria-label={items[i]!} shape="round" />
        <TextField
          label="Item {i + 1}"
          hideLabel
          quiet
          multiline
          grow
          placeholder="Add an item"
          bind:value={items[i]}
        />
      </div>
    {/each}
    <TextField
      label="Comment"
      multiline
      grow
      placeholder="Without quiet, it grows in its outline"
    />
  </div>
</Section>

<style>
  .fields {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--mica-space-4);
    align-items: start;
  }
  .page {
    display: grid;
    gap: var(--mica-space-2);
    max-width: 480px;
  }
  .heading {
    font: var(--mica-type-headline-medium);
    letter-spacing: var(--mica-tracking-headline-medium);
  }
  .item {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--mica-space-4);
    align-items: start;
    font: var(--mica-type-body-large);
    letter-spacing: var(--mica-tracking-body-large);
  }
  .item :global(.mica-checkbox) {
    margin-top: var(--mica-space-2);
  }
</style>
