<script lang="ts">
  import Sheet from "../Sheet.svelte";

  let {
    modal = true,
    onclose,
    fullscreenBelow,
  }: {
    modal?: boolean;
    onclose?: () => void;
    fullscreenBelow?: number;
  } = $props();
  let open = $state(false);
</script>

<button type="button" onclick={() => (open = true)}>Open</button>
<span data-testid="state">{open ? "open" : "closed"}</span>
<Sheet
  bind:open
  title="WRK-41 Opaque panel"
  {modal}
  {onclose}
  {fullscreenBelow}
>
  {#snippet actions()}<button type="button">Star</button>{/snippet}
  <!-- svelte-ignore a11y_autofocus -->
  <input aria-label="Title" autofocus />
  {#snippet footer()}<button type="button">Save</button>{/snippet}
</Sheet>
