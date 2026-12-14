<script lang="ts">
  import CardDisclosure from "../CardDisclosure.svelte";
  import Checkbox from "../../inputs/Checkbox.svelte";
  import ListRow from "../../lists/ListRow.svelte";

  let { open = $bindable(false) }: { open?: boolean } = $props();
  let items = $state([
    { title: "Capture a trace", done: true },
    { title: "Fix bank conflicts", done: false },
    { title: "Write up the numbers", done: false },
  ]);
  const done = $derived(items.filter((item) => item.done).length);
</script>

<CardDisclosure
  {done}
  total={items.length}
  label="Sub-tasks of WRK-4"
  bind:open
>
  {#each items as item (item.title)}
    <ListRow size="sm" muted={item.done}>
      {#snippet leading()}
        <Checkbox
          shape="round"
          size="sm"
          bind:checked={item.done}
          aria-label="Done: {item.title}"
        />
      {/snippet}
      {item.title}
    </ListRow>
  {/each}
</CardDisclosure>
<CardDisclosure done={2} total={2} label="Checklist" />
