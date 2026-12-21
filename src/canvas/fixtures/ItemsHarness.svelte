<!-- A CanvasSurface holding CanvasItems, its selection shown for tests. -->
<script lang="ts">
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  type Item = { id: string; x: number; y: number; width: number };
  let {
    items,
    onopen,
    ...rest
  }: {
    items: Item[];
    onopen?: (id: string) => void;
    [key: string]: unknown;
  } = $props();
  let selected = $state<string[]>([]);
</script>

<output data-selected={selected.join(",")}></output>
<CanvasSurface label="Canvas" bind:selected {...rest}>
  {#each items as item (item.id)}
    <CanvasItem
      id={item.id}
      label="Item {item.id}"
      x={item.x}
      y={item.y}
      width={item.width}
      height={40}
      {onopen}
    >
      {#snippet children(state)}
        <span>{item.id}{state.selected ? " (selected)" : ""}</span>
      {/snippet}
    </CanvasItem>
  {/each}
</CanvasSurface>
