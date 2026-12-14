<script lang="ts">
  import Menu, { type MenuItem, type MenuLabels } from "../Menu.svelte";

  let { items, labels }: { items: MenuItem[]; labels?: Partial<MenuLabels> } =
    $props();
</script>

<Menu {items} {labels} label="Issue actions">
  {#snippet trigger(props)}
    <button {...props}>Actions</button>
  {/snippet}
</Menu>
