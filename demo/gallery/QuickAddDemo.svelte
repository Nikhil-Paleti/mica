<script lang="ts">
  import { Button, Dialog, TextField } from "../../src";
  import Section from "./Section.svelte";

  let quick = $state(false);
  let full = $state(false);
  let title = $state("");
  let notes = $state("");
  let saved = $state<string[]>([]);

  function save(again = false) {
    if (!title.trim()) return;
    saved = [...saved, title.trim()];
    title = "";
    notes = "";
    quick = again;
    full = false;
  }
</script>

<Section
  title="Quick-add (headerless Dialog)"
  note="Create opens a small dialog near the top; More options opens the full one with the title carried over."
>
  <div class="v3-row">
    <Button variant="primary" shortcut="C" onclick={() => (quick = true)}>
      New issue
    </Button>
    <span class="v3-muted">
      {saved.length ? `Created: ${saved.join(", ")}` : "Nothing created yet"}
    </span>
  </div>
</Section>

<Dialog bind:open={quick} title="New issue" headerless size="md">
  <form
    class="quick"
    onsubmit={(event) => {
      event.preventDefault();
      save();
    }}
  >
    <!-- svelte-ignore a11y_autofocus -->
    <input
      class="title"
      bind:value={title}
      placeholder="Issue title"
      aria-label="Title"
      autofocus
      onkeydown={(event) => {
        // Cmd+Enter saves and keeps the quick-add open for the next one.
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          save(true);
        }
      }}
    />
    <div class="bar">
      <button
        type="button"
        class="more"
        onclick={() => {
          quick = false;
          full = true;
        }}
      >
        More options
      </button>
      <Button type="submit" variant="primary" size="sm" shortcut="↵">
        Create
      </Button>
    </div>
  </form>
</Dialog>

<Dialog bind:open={full} title="New issue">
  <div class="v3-stack">
    <TextField label="Title" bind:value={title} />
    <TextField label="Description" multiline bind:value={notes} />
  </div>
  {#snippet footer()}
    <Button variant="ghost" onclick={() => (full = false)}>Cancel</Button>
    <Button variant="primary" onclick={() => save()}>Create issue</Button>
  {/snippet}
</Dialog>

<style>
  .quick {
    display: grid;
    gap: var(--mica-space-3);
  }
  .title {
    width: 100%;
    padding: 0;
    border: 0;
    outline: 0;
    background: none;
    color: var(--mica-on-surface);
    font: var(--mica-type-title-medium);
    letter-spacing: var(--mica-tracking-title-medium);
  }
  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .more {
    padding: 0;
    border: 0;
    background: none;
    color: var(--mica-primary);
    font: var(--mica-type-label-large);
    letter-spacing: var(--mica-tracking-label-large);
    cursor: pointer;
  }
</style>
