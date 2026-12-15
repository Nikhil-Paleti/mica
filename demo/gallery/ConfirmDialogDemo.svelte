<script lang="ts">
  import { Button, ConfirmDialog, TextField } from "../../src";
  import Section from "./Section.svelte";

  let simple = $state(false);
  let slow = $state(false);
  let typed = $state(false);
  let name = $state("");
  let last = $state("Nothing yet");

  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
</script>

<Section
  title="ConfirmDialog"
  note="Asks before something undo can't bring back. Cancel has focus, the confirm button repeats the verb, and a slow confirm shows loading until it's done."
>
  <div class="v3-row">
    <Button variant="danger" onclick={() => (simple = true)}>
      Delete Garden
    </Button>
    <Button variant="danger" onclick={() => (slow = true)}>
      Delete 12 issues
    </Button>
    <Button
      variant="danger"
      onclick={() => {
        name = "";
        typed = true;
      }}
    >
      Delete workspace
    </Button>
    <span class="v3-muted">Last action: {last}</span>
  </div>
  <ConfirmDialog
    bind:open={simple}
    title="Delete Garden?"
    description="Its 12 tasks are deleted too. This can't be undone."
    confirm="Delete space"
    onconfirm={() => (last = "Deleted Garden")}
  />
  <ConfirmDialog
    bind:open={slow}
    title="Delete 12 issues?"
    description="They can't be restored."
    confirm="Delete issues"
    onconfirm={async () => {
      await wait(1200);
      last = "Deleted 12 issues";
    }}
  />
  <ConfirmDialog
    bind:open={typed}
    title="Delete Acme?"
    description="Every project, issue and member goes. Type its name to confirm."
    confirm="Delete workspace"
    disabled={name !== "Acme"}
    onconfirm={() => (last = "Deleted Acme")}
  >
    <TextField label="Workspace name" placeholder="Acme" bind:value={name} />
  </ConfirmDialog>
</Section>
