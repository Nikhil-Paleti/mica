<!-- A CanvasSurface with its view bound, shown in data attributes for tests. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  import CanvasSurface from "../CanvasSurface.svelte";

  let {
    children,
    ...rest
  }: {
    children?: Snippet;
    [key: string]: unknown;
  } = $props();
  let vx = $state(0);
  let vy = $state(0);
  let vs = $state(1);
  let surface = $state<CanvasSurface>();
  export const api = () => surface!;
</script>

<output data-view="{vx},{vy},{vs}"></output>
<CanvasSurface
  bind:this={surface}
  label="Canvas"
  bind:x={vx}
  bind:y={vy}
  bind:scale={vs}
  {...rest}
>
  {@render children?.()}
</CanvasSurface>
