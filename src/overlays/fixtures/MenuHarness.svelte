<script lang="ts">
  import Menu, { type MenuItem } from "../Menu.svelte";

  let { items }: { items: MenuItem[] } = $props();
</script>

<Menu {items} label="Issue actions">
  {#snippet trigger(props)}
    <button {...props}>Actions</button>
  {/snippet}
</Menu>
