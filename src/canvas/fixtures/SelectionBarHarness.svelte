<!-- Two items, a connector and a selection bar, for tests. -->
<script lang="ts">
  import CanvasConnector from "../CanvasConnector.svelte";
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSelectionBar from "../CanvasSelectionBar.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  let {
    selected = $bindable([]),
    bar = {},
    ...rest
  }: {
    selected?: string[];
    bar?: Record<string, unknown>;
    [key: string]: unknown;
  } = $props();
</script>

<CanvasSurface label="Canvas" bind:selected {...rest}>
  <CanvasConnector id="ab" from="a" to="b" label="blocks" />
  <CanvasItem id="a" label="Item a" x={0} y={0} width={100} height={40} />
  <CanvasItem id="b" label="Item b" x={300} y={0} width={100} height={40} />
  {#snippet overlay()}
    <CanvasSelectionBar {...bar}>
      {#snippet children(ids)}<button>Act on {ids.length}</button>{/snippet}
    </CanvasSelectionBar>
  {/snippet}
</CanvasSurface>
