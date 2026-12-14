<script lang="ts">
  import Panel from "../Panel.svelte";

  let {
    onclose,
    flush = false,
    color,
  }: { onclose?: () => void; flush?: boolean; color?: string } = $props();
</script>

<Panel title="WRK-41 Opaque issue panel" {onclose} {flush} {color}>
  {#snippet actions()}
    <button type="button">Copy link</button>
  {/snippet}
  <p>Body text</p>
  {#snippet footer()}
    <button type="button">Done</button>
  {/snippet}
</Panel>
