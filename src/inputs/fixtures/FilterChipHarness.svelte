<script lang="ts">
  import type { Option } from "../../utils/option";
  import FilterChip, { type FilterChipLabels } from "../FilterChip.svelte";

  let {
    value,
    onchange,
    disabled,
    labels,
  }: {
    value?: string | string[];
    onchange?: (value: string | string[] | undefined) => void;
    disabled?: boolean;
    labels?: Partial<FilterChipLabels>;
  } = $props();

  const options: Option[] = [
    { value: "todo", label: "Todo", hint: "8" },
    { value: "doing", label: "In progress" },
    { value: "done", label: "Done" },
    { value: "old", label: "Archived", disabled: true },
  ];
  // svelte-ignore state_referenced_locally
  let picked = $state(value);
</script>

<FilterChip
  label="Status"
  {options}
  bind:value={picked}
  {onchange}
  {disabled}
  {labels}
/>
<p data-testid="value">{JSON.stringify(picked)}</p>
