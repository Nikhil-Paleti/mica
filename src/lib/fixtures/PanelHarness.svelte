<script lang="ts">
  import Panel from "../Panel.svelte";

  let { onclose, flush = false }: { onclose?: () => void; flush?: boolean } =
    $props();
</script>

<Panel title="WRK-41 Opaque issue panel" {onclose} {flush}>
  {#snippet actions()}
    <button type="button">Copy link</button>
  {/snippet}
  <p>Body text</p>
  {#snippet footer()}
    <button type="button">Done</button>
  {/snippet}
</Panel>
