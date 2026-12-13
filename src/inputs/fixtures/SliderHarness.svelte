<script lang="ts">
  import Slider from "../Slider.svelte";

  let { onkey }: { onkey?: (key: string) => void } = $props();
  let volume = $state(50);
  let price: [number, number] = $state([20, 80]);
  let committed = $state<number | [number, number]>();
</script>

<svelte:window onkeydown={(event) => onkey?.(event.key)} />
<Slider
  label="Volume"
  bind:value={volume}
  format={(v) => `${v}%`}
  oncommit={(v) => (committed = v)}
/>
<Slider label="Price" bind:value={price} step={5} />
<p>volume {volume}, price {price.join("-")}, committed {committed ?? "none"}</p>
