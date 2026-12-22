<script lang="ts">
  import StatusIcon, {
    type ItemStatus,
  } from "../../patterns/StatusIcon.svelte";
  import Menu from "../Menu.svelte";

  const items: { label: string; status?: ItemStatus; onselect: () => void }[] =
    [
      { label: "Done", status: "done", onselect: () => {} },
      { label: "None", onselect: () => {} },
    ];
</script>

<Menu {items} label="Move to">
  {#snippet trigger(props)}
    <button {...props}>Move to</button>
  {/snippet}
  {#snippet icon(item)}
    {#if item.status}<StatusIcon status={item.status} />{/if}
  {/snippet}
</Menu>
