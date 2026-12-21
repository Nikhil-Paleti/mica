<!-- Items joined by CanvasConnectors, for tests. -->
<script lang="ts">
  import CanvasConnector, { type CanvasEnd } from "../CanvasConnector.svelte";
  import CanvasItem from "../CanvasItem.svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  type Link = {
    id?: string;
    key?: string;
    from: CanvasEnd;
    to: CanvasEnd;
  } & Record<string, unknown>;
  let {
    links,
    items = [
      { id: "a", x: 0, y: 0 },
      { id: "b", x: 300, y: 0 },
      { id: "c", x: 0, y: 200 },
      { id: "far", x: 5000, y: 5000 },
    ],
    ...rest
  }: {
    links: Link[];
    items?: { id: string; x: number; y: number }[];
    [key: string]: unknown;
  } = $props();
  let selected = $state<string[]>([]);
</script>

<output data-selected={selected.join(",")}></output>
<CanvasSurface
  label="Canvas"
  bind:selected
  onmove={(moves) => {
    for (const m of moves)
      Object.assign(
        items.find((i) => i.id === m.id)!,
        m,
      );
  }}
  {...rest}
>
  {#each links as { key, ...link } (key ?? link.id)}
    <CanvasConnector data-testid={key ?? link.id} {...link} />
  {/each}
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
