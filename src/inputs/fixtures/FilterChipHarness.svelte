<script lang="ts">
  import PriorityIcon from "../../patterns/PriorityIcon.svelte";
  import type { Option } from "../../utils/option";
  import FilterChip, { type FilterChipLabels } from "../FilterChip.svelte";

  let {
    value,
    onchange,
    disabled,
    labels,
    icons,
    drawn,
  }: {
    value?: string | string[];
    onchange?: (value: string | string[] | undefined) => void;
    disabled?: boolean;
    labels?: Partial<FilterChipLabels>;
    /** Gives the first option an icon by name. */
    icons?: boolean;
    /** Draws every option's icon with a snippet. */
    drawn?: boolean;
  } = $props();

  const options: Option[] = $derived([
    {
      value: "todo",
      label: "Todo",
      hint: "8",
      icon: icons ? "flag" : undefined,
    },
    { value: "doing", label: "In progress" },
    { value: "done", label: "Done" },
    { value: "old", label: "Archived", disabled: true },
  ]);
  // svelte-ignore state_referenced_locally
  let picked = $state(value);
</script>

{#snippet bars(option: Option)}<PriorityIcon
    priority={2}
    label={option.value}
  />{/snippet}

<FilterChip
  label="Status"
  {options}
  bind:value={picked}
  {onchange}
  {disabled}
  {labels}
  icon={drawn ? bars : undefined}
/>
<p data-testid="value">{JSON.stringify(picked)}</p>
