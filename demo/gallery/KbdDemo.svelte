<script lang="ts">
  import { Kbd } from "../../src";
  import Section from "./Section.svelte";
</script>

<Section title="Kbd">
  <div class="v3-row">
    <Kbd keys={["⌘", "K"]} />
    <Kbd keys="C" />
    <Kbd keys={["⇧", "↑"]} />
    <Kbd keys={["Ctrl", "Enter"]} variant="outline" size="md" />
    <Kbd keys={[["G"], ["I"]]} />
    <Kbd keys={[["N"], ["P"]]} variant="outline" size="md" />
    <span class="v3-muted">Press <Kbd keys="?" /> for all shortcuts</span>
  </div>
</Section>
