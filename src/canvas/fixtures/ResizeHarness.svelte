<!-- A resizable CanvasItem that applies its resizes, for tests. -->
<script lang="ts">
  import type { CanvasRect } from "../geometry";
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  let {
    onresize,
    ...rest
  }: {
    onresize?: (id: string, rect: CanvasRect) => void;
    [key: string]: unknown;
  } = $props();
  let box = $state({ x: 0, y: 0, width: 160, height: 64 });
  let selected = $state<string[]>([]);
</script>

<CanvasSurface
  label="Canvas"
  bind:selected
  onresize={(id, rect) => {
    onresize?.(id, rect);
    box = rect;
  }}
  {...rest}
>
  <CanvasItem id="a" label="Item a" {...box} resizable />
  <CanvasItem id="b" label="Item b" x={400} y={0} width={100} height={40} />
</CanvasSurface>
