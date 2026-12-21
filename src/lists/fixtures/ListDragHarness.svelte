<script lang="ts">
  import DragHandle from "../DragHandle.svelte";
  import ListDrag, { type ListMove } from "../ListDrag.svelte";
  import ListGroup from "../ListGroup.svelte";
  import ListRow from "../ListRow.svelte";

  let {
    onmove,
    onopen,
    handle = false,
    collapsed = false,
  }: {
    onmove?: (move: ListMove) => void;
    onopen?: (id: string) => void;
    handle?: boolean;
    collapsed?: boolean;
  } = $props();

  let groups = $state([
    { key: "a", title: "Alpha", rows: ["a1", "a2"] },
    { key: "b", title: "Bravo", rows: ["b1"] },
  ]);

  function move(next: ListMove) {
    onmove?.(next);
    for (const group of groups)
      group.rows = group.rows.filter((row) => row !== next.id);
    const to = groups.find((group) => group.key === next.to)!;
    to.rows.splice(next.index ?? to.rows.length, 0, next.id);
  }
</script>

<ListDrag onmove={move} {handle} data-test="list">
  {#each groups as group, g (group.key)}
    <ListGroup
      key={group.key}
      title={group.title}
      collapsed={g === 1 && collapsed}
    >
      {#each group.rows as row (row)}
        <ListRow dragId={row} onclick={() => onopen?.(row)}>
          {#snippet leading()}<DragHandle label="Move {row}" />{/snippet}
          Row {row}
        </ListRow>
      {/each}
    </ListGroup>
  {/each}
</ListDrag>
