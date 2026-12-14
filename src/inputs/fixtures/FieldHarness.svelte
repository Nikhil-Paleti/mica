<script lang="ts">
  import DateField from "../../datetime/DateField.svelte";
  import Field from "../Field.svelte";
  import SegmentedControl from "../SegmentedControl.svelte";
  import Select from "../Select.svelte";
  import ToggleButton from "../ToggleButton.svelte";

  let { error }: { error?: string } = $props();
</script>

<Select
  label="Status"
  showLabel
  value="todo"
  options={[
    { value: "todo", label: "Todo" },
    { value: "done", label: "Done" },
  ]}
/>
<Select label="Quiet" options={[{ value: 1, label: "One" }]} />
<DateField label="Due date" showLabel />
<SegmentedControl
  label="View"
  showLabel
  value="list"
  options={[
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
  ]}
/>
<Field label="Repeat on" mode="group" description="Pick the days" {error}>
  {#snippet children()}
    <ToggleButton>Mon</ToggleButton>
    <ToggleButton>Tue</ToggleButton>
  {/snippet}
</Field>
<Field label="Estimate" inline required labelWidth="96px">
  {#snippet children({ id, describedBy })}
    <input {id} aria-describedby={describedBy} />
  {/snippet}
</Field>
