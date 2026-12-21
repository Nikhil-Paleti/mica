<!-- A CanvasItem showing its detail level, at a given zoom, for tests. -->
<script lang="ts">
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  let { scale = 1, ...rest }: { scale?: number; [key: string]: unknown } =
    $props();
</script>

<CanvasSurface label="Canvas" {scale} {...rest}>
  <CanvasItem id="a" label="Item a" x={0} y={0} width={100} height={40}>
    {#snippet children({ detail })}<span>{detail}</span>{/snippet}
  </CanvasItem>
</CanvasSurface>
