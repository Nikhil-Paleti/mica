<script lang="ts">
  import {
    findMarks,
    Highlight,
    rank,
    TextField,
    type TextPattern,
  } from "../../src";
  import Section from "./Section.svelte";

  // The app decides what to mark; this is one app's syntax.
  const patterns: TextPattern[] = [
    { pattern: /!(urgent|high|medium|low)\b/, color: "red", kind: "priority" },
    { pattern: /#[\w-]+/, color: "purple", kind: "label" },
    { pattern: /@[\w-]+/, color: "blue", kind: "project" },
    { pattern: /\b(today|tomorrow|mon|tue|wed|thu|fri)\b/i, color: "green" },
  ];
  let title = $state("Fix sheet scroll !high #ui @store tomorrow");
  let notes = $state("Ask #design about it on fri.\nThen ship @mica 0.4");

  // Highlight marks the letters a search matched, from match() or rank().
  const pages = [
    "Open settings",
    "Keyboard shortcuts",
    "Release notes",
    "Team members",
    "Billing and plans",
  ];
  let query = $state("set");
  const found = $derived(rank(pages, query, (page) => page));
</script>

<Section
  title="Text field with highlights"
  note="TextField takes `highlight`: marks, or a function from the value to marks. findMarks() turns the app's own patterns into marks. Here: !priority, #label, @project and a day."
>
  <div class="v3-stack">
    <TextField
      label="Quick add"
      bind:value={title}
      highlight={(text) => findMarks(text, patterns)}
    />
    <TextField
      label="Notes"
      multiline
      bind:value={notes}
      highlight={(text) => findMarks(text, patterns)}
    />
  </div>
</Section>

<Section
  title="Highlight: search matches"
  note="Highlight marks the letters a search matched in a line of text. Give it the ranges match() or rank() return; the command palette and the combobox draw their matches with it."
>
  <div class="v3-stack">
    <TextField label="Search pages" bind:value={query} />
    <ul class="results">
      {#each found as { item, match } (item)}
        <li><Highlight text={item} ranges={match.ranges} /></li>
      {:else}
        <li class="v3-muted">No pages match</li>
      {/each}
    </ul>
  </div>
</Section>

<style>
  .results {
    display: grid;
    gap: var(--mica-space-1);
    margin: 0;
    padding: 0;
    list-style: none;
    font: var(--mica-type-body);
  }
</style>
