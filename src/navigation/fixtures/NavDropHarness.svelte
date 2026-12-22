<script lang="ts">
  import DragHandle from "../../lists/DragHandle.svelte";
  import ListDrag, { type ListMove } from "../../lists/ListDrag.svelte";
  import NavItem from "../NavItem.svelte";
  import NavSection from "../NavSection.svelte";

  let { onmove }: { onmove?: (move: ListMove) => void } = $props();

  let folders = $state([
    { key: "a", title: "Alpha", open: true, items: ["a1", "a2"] },
    { key: "b", title: "Bravo", open: false, items: ["b1"] },
    { key: "c", title: "Charlie", open: true, items: ["c1"] },
  ]);

  function move(next: ListMove) {
    onmove?.(next);
    for (const folder of folders)
      folder.items = folder.items.filter((item) => item !== next.id);
    folders.find((folder) => folder.key === next.to)!.items.push(next.id);
  }
</script>

<ListDrag reorder={false} onmove={move}>
  <NavSection title="Folders">
    {#each folders as folder (folder.key)}
      <NavItem label={folder.title} key={folder.key} bind:open={folder.open}>
        {#each folder.items as item (item)}
          <NavItem label={item} dragId={item} href="#{item}">
            {#snippet handle()}<DragHandle label="Move {item}" />{/snippet}
          </NavItem>
        {/each}
      </NavItem>
    {/each}
  </NavSection>
</ListDrag>
