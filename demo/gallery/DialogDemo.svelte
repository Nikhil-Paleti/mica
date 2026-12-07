<script lang="ts">
  import { Button, Dialog, Select, TextField } from "../../src";
  import Section from "./Section.svelte";

  let editing = $state(false);
  let confirming = $state(false);
  let large = $state(false);
  let draft = $state("Opaque issue panel");
  let status = $state("todo");
  let last = $state("Nothing yet");
</script>

<Section title="Dialog" note="A form dialog, an alert dialog and a large one.">
  <div class="v3-row">
    <Button onclick={() => (editing = true)}>Edit issue</Button>
    <Button variant="danger" onclick={() => (confirming = true)}>
      Delete issue
    </Button>
    <Button variant="ghost" onclick={() => (large = true)}>Large</Button>
    <span class="v3-muted">Last action: {last}</span>
  </div>
  <Dialog
    bind:open={editing}
    title="Edit WRK-41"
    description="Changes save when you press Save."
  >
    <div class="v3-stack">
      <TextField label="Title" bind:value={draft} autofocus />
      <Select
        label="Status"
        showLabel
        bind:value={status}
        options={[
          { value: "todo", label: "Todo" },
          { value: "progress", label: "In progress" },
          { value: "done", label: "Done" },
        ]}
      />
    </div>
    {#snippet footer()}
      <Button onclick={() => (editing = false)}>Cancel</Button>
      <Button
        variant="primary"
        shortcut="⌘↵"
        onclick={() => {
          editing = false;
          last = `Saved "${draft}"`;
        }}
      >
        Save
      </Button>
    {/snippet}
  </Dialog>
  <Dialog
    bind:open={confirming}
    alert
    size="sm"
    title="Delete WRK-41?"
    description="It moves to the trash for 30 days."
  >
    {#snippet footer()}
      <Button onclick={() => (confirming = false)}>Cancel</Button>
      <Button
        variant="danger"
        onclick={() => {
          confirming = false;
          last = "Deleted WRK-41";
        }}
      >
        Delete
      </Button>
    {/snippet}
  </Dialog>
  <Dialog bind:open={large} size="lg" title="Keyboard shortcuts">
    <p class="v3-muted">A large dialog for longer content.</p>
  </Dialog>
</Section>
