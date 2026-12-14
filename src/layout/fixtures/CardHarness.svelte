<script lang="ts">
  import Card from "../Card.svelte";

  let {
    onclick,
    onstep,
    href,
    selected = false,
    color,
  }: {
    onclick?: () => void;
    onstep?: () => void;
    href?: string;
    selected?: boolean;
    color?: string;
  } = $props();
</script>

<Card label="Kernels" {onclick} {href} {selected} {color} data-id="kernels">
  <h3>Kernels</h3>
  <p>Faster inference at work.</p>
  <button type="button" onclick={onstep}>Tick next step</button>
</Card>
