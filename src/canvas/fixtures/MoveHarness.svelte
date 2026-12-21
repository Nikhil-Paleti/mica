<!-- Movable CanvasItems that apply their moves, for tests. -->
<script lang="ts">
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface, { type CanvasMove } from "../CanvasSurface.svelte";

  let {
    onmove,
    ...rest
  }: { onmove?: (moves: CanvasMove[]) => void; [key: string]: unknown } =
    $props();
  let items = $state([
    { id: "a", x: 0, y: 0 },
    { id: "b", x: 200, y: 0 },
  ]);
  let selected = $state<string[]>([]);
</script>

<CanvasSurface
  label="Canvas"
  bind:selected
  onmove={(moves) => {
    onmove?.(moves);
    for (const m of moves)
      Object.assign(
        items.find((i) => i.id === m.id)!,
        m,
      );
  }}
  {...rest}
>
  {#each items as item (item.id)}
    <CanvasItem
      id={item.id}
      label="Item {item.id}"
      x={item.x}
      y={item.y}
      width={100}
      height={40}
    />
  {/each}
</CanvasSurface>
