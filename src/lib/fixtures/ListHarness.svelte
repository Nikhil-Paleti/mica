<script lang="ts">
  import ListGroup from "../ListGroup.svelte";
  import ListRow from "../ListRow.svelte";

  let {
    onopen,
    ondone,
  }: { onopen?: (id: string) => void; ondone?: (id: string) => void } =
    $props();
</script>

<ListGroup title="In progress" count={3}>
  <ListRow onclick={() => onopen?.("41")} selected>
    {#snippet leading()}
      <button type="button" onclick={() => ondone?.("41")}>Done 41</button>
    {/snippet}
    Opaque panel
    {#snippet end()}Dec 8{/snippet}
  </ListRow>
  <ListRow href="#42" data-id="42" data-kind="issue" current>
    Glass dropdowns
  </ListRow>
  <ListRow onclick={() => onopen?.("43")} selected current={false}>
    Picked row
  </ListRow>
</ListGroup>
<ListGroup title="Notes" collapsible={false}>
  <ListRow>Static row</ListRow>
  <ListRow>
    <input aria-label="Rename" value="Renaming" />
  </ListRow>
</ListGroup>
