<script lang="ts">
  import { Button, Dialog, Select, Switch, TextField } from "../../src";
  import Section from "./Section.svelte";

  let editing = $state(false);
  let confirming = $state(false);
  let large = $state(false);
  let settings = $state(false);
  let project = $state("mica");
  let archived = $state(false);
  let draft = $state("Opaque issue panel");
  let status = $state("todo");
  let last = $state("Nothing yet");
</script>

<Section
  title="Dialog"
  note="A form dialog, an alert dialog, a large one, and settings that save as they change, closed with one Done button."
>
  <div class="v3-row">
    <Button onclick={() => (editing = true)}>Edit issue</Button>
    <Button variant="danger" onclick={() => (confirming = true)}>
      Delete issue
    </Button>
    <Button variant="ghost" onclick={() => (large = true)}>Large</Button>
    <Button variant="ghost" onclick={() => (settings = true)}>Settings</Button>
    <span class="v3-muted">Last action: {last}</span>
  </div>
  <Dialog
    bind:open={editing}
    title="Edit ENG-41"
    description="Enter or Save keeps the changes."
    onsubmit={() => {
      editing = false;
      last = `Saved "${draft}"`;
    }}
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
      <Button variant="ghost" onclick={() => (editing = false)}>Cancel</Button>
      <Button variant="primary" type="submit">Save</Button>
    {/snippet}
  </Dialog>
  <Dialog
    bind:open={confirming}
    alert
    size="sm"
    title="Delete ENG-41?"
    description="It moves to the trash for 30 days."
  >
    {#snippet footer()}
      <Button variant="ghost" onclick={() => (confirming = false)}>
        Cancel
      </Button>
      <Button
        variant="danger"
        onclick={() => {
          confirming = false;
          last = "Deleted ENG-41";
        }}
      >
        Delete
      </Button>
    {/snippet}
  </Dialog>
  <!-- Each change saves as it happens, so the dialog only needs Done. -->
  <Dialog
    bind:open={settings}
    size="sm"
    title="Project settings"
    description="Changes save as you make them."
  >
    <div class="v3-stack">
      <TextField
        label="Name"
        bind:value={project}
        oninput={() => (last = `Renamed to "${project}"`)}
      />
      <Switch
        bind:checked={archived}
        onchange={(on) => (last = on ? "Archived" : "Unarchived")}
      >
        Archived
      </Switch>
    </div>
    {#snippet footer()}
      <Button variant="primary" onclick={() => (settings = false)}>Done</Button>
    {/snippet}
  </Dialog>
  <Dialog bind:open={large} size="lg" title="Keyboard shortcuts">
    <p class="v3-muted">A large dialog for longer content.</p>
  </Dialog>
</Section>
