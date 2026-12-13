<script lang="ts">
  import Menu, { type MenuItem } from "../Menu.svelte";

  let { items }: { items: MenuItem[] } = $props();
</script>

<Menu {items} label="Row actions" opensOn="context">
  {#snippet trigger(props)}
    <button {...props} type="button" data-row>Fix the login bug</button>
  {/snippet}
</Menu>
