<script lang="ts">
  import { Button, Toaster, toast } from "../../src";
  import Section from "./Section.svelte";
  import { getPane } from "./pane";

  const pane = getPane();

  let archived = $state(false);
</script>

<Section
  title="Toast"
  note="Undo instead of asking first; problems stay until dismissed."
>
  <div class="v3-row">
    <Button
      onclick={() => {
        archived = true;
        toast("Issue archived", {
          action: { label: "Undo", run: () => (archived = false) },
        });
      }}
    >
      Archive issue
    </Button>
    <Button onclick={() => toast("Link copied")}>Copy link</Button>
    <Button
      onclick={() =>
        toast("Couldn't save. Check your connection and try again.", {
          tone: "problem",
          action: { label: "Retry", run: () => toast("Saved") },
        })}
    >
      Fail a save
    </Button>
    <span class="v3-muted">issue {archived ? "archived" : "in the list"}</span>
  </div>
</Section>
{#if pane.primary}<Toaster />{/if}
