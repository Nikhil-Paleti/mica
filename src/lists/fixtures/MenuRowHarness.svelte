<script lang="ts">
  import Icon from "../../icons/Icon.svelte";
  import Menu from "../../overlays/Menu.svelte";
  import ListRow from "../ListRow.svelte";

  let { onpick }: { onpick?: (label: string) => void } = $props();

  const items = ["Red", "Blue"].map((label) => ({
    label,
    onselect: () => onpick?.(label),
  }));
</script>

<ul>
  <Menu label="Labels" {items}>
    {#snippet trigger(props)}
      <ListRow size="sm" trigger={props} data-row="labels" muted>
        {#snippet leading()}<Icon name="tag" />{/snippet}
        Add labels
      </ListRow>
    {/snippet}
  </Menu>
</ul>
