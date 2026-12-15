<!-- A SidePanel docked in a SplitView, with its props spread onto the panel,
     for the tests that render every component by name. -->
<script lang="ts">
  import type { ComponentProps } from "svelte";
  import SidePanel from "../SidePanel.svelte";
  import SplitView from "../SplitView.svelte";

  let {
    ref = $bindable(null),
    ...props
  }: Partial<ComponentProps<typeof SidePanel>> = $props();
</script>

<SplitView dockFrom={0}>
  x
  {#snippet panel()}
    <SidePanel open bind:ref {...props}>y</SidePanel>
  {/snippet}
</SplitView>
