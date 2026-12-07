<script lang="ts">
  import { Slider } from "../../src";
  import Section from "./Section.svelte";

  let volume = $state(64);
  let price: [number, number] = $state([20, 80]);
  let committed = $state(64);
</script>

<Section
  title="Slider"
  note="One value or a range. Arrows step, Page Up and Down jump, Home and End go to the ends."
>
  <div class="v3-stack" style="max-width: 360px">
    <div class="v3-row" style="flex-wrap: nowrap">
      <Slider
        label="Volume"
        bind:value={volume}
        format={(v) => `${v}%`}
        oncommit={(v) => (committed = v as number)}
      />
      <span class="v3-muted" style="min-width: 7ch">{volume}%</span>
    </div>
    <div class="v3-row" style="flex-wrap: nowrap">
      <Slider label="Price" bind:value={price} step={5} />
      <span class="v3-muted" style="min-width: 7ch">{price[0]}–{price[1]}</span>
    </div>
    <Slider label="Small" value={30} size="sm" />
    <Slider label="Disabled" value={40} disabled />
    <span class="v3-muted">Last committed volume: {committed}%</span>
  </div>
</Section>
