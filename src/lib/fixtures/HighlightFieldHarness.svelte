<script lang="ts">
  import TextField from "../TextField.svelte";
  import { findMarks } from "../../utils/marks";

  let { multiline = false }: { multiline?: boolean } = $props();
  let value = $state("Ship !high #ui");
  let typed = $state(0);
</script>

<TextField
  label="Quick add"
  bind:value
  {multiline}
  oninput={() => typed++}
  highlight={(text) =>
    findMarks(text, [
      { pattern: /!\w+/, color: "red", kind: "priority" },
      { pattern: /#\w+/, kind: "label" },
    ])}
/>
<output data-testid="typed">{typed}</output>
