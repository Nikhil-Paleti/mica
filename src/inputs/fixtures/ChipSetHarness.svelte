<script lang="ts">
  import ChipSet from "../ChipSet.svelte";

  let { onkeydown }: { onkeydown?: (event: KeyboardEvent) => void } = $props();
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div {onkeydown}>
  <ChipSet label="Filters">
    <button>One</button>
    <button disabled>Two</button>
    <a href="#three">Three</a>
    <button>Four</button>
  </ChipSet>
</div>
