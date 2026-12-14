<script lang="ts">
  import Tooltip from "../Tooltip.svelte";
</script>

<Tooltip content="Archive this issue" delay={0}>
  {#snippet trigger(props)}<button {...props}>Archive</button>{/snippet}
</Tooltip>
