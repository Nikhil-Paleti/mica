<!-- A frame with an item in it and one outside, for tests. -->
<script lang="ts">
  import CanvasFrame from "../CanvasFrame.svelte";
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface, { type CanvasMove } from "../CanvasSurface.svelte";

  let {
    onmove,
    frame = {},
    ...rest
  }: {
    onmove?: (moves: CanvasMove[]) => void;
    frame?: Record<string, unknown>;
    [key: string]: unknown;
  } = $props();
  let boxes = $state([
    { id: "f", x: 0, y: 0, width: 400, height: 200 },
    { id: "a", x: 32, y: 64, width: 100, height: 40 },
    { id: "b", x: 600, y: 64, width: 100, height: 40 },
  ]);
  let selected = $state<string[]>([]);
</script>

<output data-selected={selected.join(",")}></output>
<CanvasSurface
  label="Canvas"
  bind:selected
  onmove={(moves) => {
    onmove?.(moves);
    for (const m of moves)
      Object.assign(
        boxes.find((b) => b.id === m.id)!,
        m,
      );
  }}
  {...rest}
>
  <CanvasFrame label="Group" {...boxes[0]!} {...frame} />
  {#each boxes.slice(1) as item (item.id)}
    <CanvasItem label="Item {item.id}" {...item} />
  {/each}
</CanvasSurface>
