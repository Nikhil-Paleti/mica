<script lang="ts">
  import { Select, StatusIcon, type ItemStatus, type Option } from "../../src";
  import Section from "./Section.svelte";

  const statuses: Option<ItemStatus>[] = [
    { value: "backlog", label: "Backlog", hint: "1" },
    { value: "todo", label: "Todo", hint: "2" },
    { value: "in_progress", label: "In progress", hint: "3" },
    { value: "in_review", label: "In review", hint: "4" },
    { value: "done", label: "Done", hint: "5" },
    { value: "canceled", label: "Canceled", disabled: true },
  ];
  const projects: Option<string>[] = [
    "Beta launch",
    "mica",
    "Website",
    "Mobile app",
    "Garage",
    "Travel video",
    "Office move",
  ].map((name) => ({ value: name, label: name }));

  let status: ItemStatus = $state("in_progress");
  let project: string | undefined = $state();
</script>

<Section
  title="Select"
  note="With icons and hints, searchable, empty, sizes and disabled. The last option is disabled."
>
  <div class="v3-row" style="align-items: end">
    <Select label="Status" showLabel options={statuses} bind:value={status}>
      {#snippet icon(option)}
        <StatusIcon status={option.value} label="" />
      {/snippet}
    </Select>
    <Select
      label="Project (searchable)"
      showLabel
      options={projects}
      bind:value={project}
      placeholder="No project"
      searchable
      searchPlaceholder="Move to project…"
    />
    <Select label="Small" showLabel options={statuses} value="todo" size="sm" />
    <Select
      label="Large (touch)"
      showLabel
      options={statuses}
      value="done"
      size="lg"
    />
    <Select
      label="Disabled"
      showLabel
      options={statuses}
      value="todo"
      disabled
    />
  </div>
</Section>

<Section
  title="Quiet"
  note="Reads as the text around it, with no box, icon or arrow, until you point at it or focus it."
>
  <p>
    Status:
    <Select quiet label="Status" options={statuses} bind:value={status} />
  </p>
</Section>
