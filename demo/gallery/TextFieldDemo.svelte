<script lang="ts">
  import { Button, TextField } from "../../src";
  import Section from "./Section.svelte";

  let title = $state("");
  let query = $state("");
  let notes = $state("");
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

<style>
  .fields {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--mica-space-4);
    align-items: start;
  }
</style>
