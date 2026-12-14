<script lang="ts">
  import Button from "../../inputs/Button.svelte";
  import Menu from "../Menu.svelte";

  let { onselect }: { onselect: () => void } = $props();
</script>

<Menu label="Issue actions" items={[{ label: "Archive", onselect }]}>
  {#snippet trigger(props)}
    <Button {...props} variant="ghost">Actions</Button>
  {/snippet}
</Menu>
