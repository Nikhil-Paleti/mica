<script lang="ts">
  import SidePanel from "../SidePanel.svelte";
  import SplitView from "../SplitView.svelte";

  let {
    onclose,
    dockFrom,
    focusOnOpen,
  }: {
    onclose?: () => void;
    dockFrom?: number;
    focusOnOpen?: boolean;
  } = $props();
  let open = $state(false);
  let width = $state(480);
</script>

<SplitView bind:width {dockFrom}>
  <button type="button" onclick={() => (open = true)}>Open</button>
  <span data-testid="state">{open ? "open" : "closed"}</span>
  <span data-testid="width">{width}</span>
  {#snippet panel()}
    <SidePanel bind:open title="WRK-41 Opaque panel" {onclose} {focusOnOpen}>
      <!-- svelte-ignore a11y_autofocus -->
      <input aria-label="Title" autofocus />
    </SidePanel>
  {/snippet}
</SplitView>
