<!-- A frame, an item and a minimap, for tests. -->
<script lang="ts">
  import CanvasFrame from "../CanvasFrame.svelte";
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasMinimap from "../CanvasMinimap.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  let { x = $bindable(0), y = $bindable(0) }: { x?: number; y?: number } =
    $props();
</script>

<output data-view="{x},{y}"></output>
<CanvasSurface label="Canvas" bind:x bind:y>
  <CanvasFrame
    id="f"
    label="Group"
    color="teal"
    x={0}
    y={0}
    width={400}
    height={200}
  />
  <CanvasItem id="a" label="Item a" x={1200} y={800} width={100} height={100} />
  <CanvasItem
    id="b"
    label="Item b"
    tint="amber"
    x={1200}
    y={400}
    width={100}
    height={100}
  />
  {#snippet overlay()}
    <CanvasMinimap />
  {/snippet}
</CanvasSurface>
