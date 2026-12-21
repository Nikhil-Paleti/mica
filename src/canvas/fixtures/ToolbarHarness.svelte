<!-- A toolbar over a canvas with one item, for tests. -->
<script lang="ts">
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";
  import CanvasToolbar from "../CanvasToolbar.svelte";

  let {
    tool = $bindable("select"),
    scale = $bindable(1),
    ...rest
  }: { tool?: string; scale?: number; [key: string]: unknown } = $props();
</script>

<output data-tool={tool} data-scale={scale}></output>
<CanvasSurface label="Canvas" bind:scale>
  <CanvasItem id="a" label="Item a" x={0} y={0} width={400} height={200} />
  {#snippet overlay()}
    <CanvasToolbar bind:tool {...rest} />
  {/snippet}
</CanvasSurface>
