<script lang="ts">
  import DateField from "../../datetime/DateField.svelte";
  import Icon from "../../icons/Icon.svelte";
  import Button from "../../inputs/Button.svelte";
  import Select from "../../inputs/Select.svelte";
  import ListRow from "../ListRow.svelte";

  let { onadd }: { onadd?: () => void } = $props();

  const sizes = [
    { value: "s", label: "Small" },
    { value: "l", label: "Large" },
  ];
</script>

<ul>
  <ListRow size="sm" data-row="one">
    {#snippet leading()}<Icon name="tag" />{/snippet}
    <Select quiet label="Size" options={sizes} value="s" />
  </ListRow>
  <ListRow size="sm" data-row="empty">
    {#snippet leading()}<Icon name="calendar" />{/snippet}
    <DateField quiet label="Due date" placeholder="Add due date" />
  </ListRow>
  <ListRow size="sm" data-row="two">
    {#snippet leading()}<Icon name="calendar" />{/snippet}
    <DateField quiet label="First day" value="2026-12-08" />
    <span>to</span>
    <DateField quiet label="Last day" value="2026-12-11" />
    {#snippet description()}
      <Button variant="ghost" size="sm" onclick={onadd}>Add time</Button>
    {/snippet}
  </ListRow>
</ul>
