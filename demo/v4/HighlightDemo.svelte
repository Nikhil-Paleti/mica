<script lang="ts">
  import { findMarks, TextField, type TextPattern } from "../../src";
  import Section from "../v3/Section.svelte";

  // The app decides what to mark; this is one app's syntax.
  const patterns: TextPattern[] = [
    { pattern: /!(urgent|high|medium|low)\b/, color: "red", kind: "priority" },
    { pattern: /#[\w-]+/, color: "purple", kind: "label" },
    { pattern: /@[\w-]+/, color: "blue", kind: "project" },
    { pattern: /\b(today|tomorrow|mon|tue|wed|thu|fri)\b/i, color: "green" },
  ];
  let title = $state("Fix sheet scroll !high #ui @slate tomorrow");
  let notes = $state("Ask #design about it on fri.\nThen ship @mica 0.4");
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
