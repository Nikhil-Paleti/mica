<script lang="ts">
  import { Select, type SelectOption } from "../../src";
  import Section from "./Section.svelte";
  import StatusRing from "./StatusRing.svelte";

  const statuses: SelectOption<string>[] = [
    { value: "backlog", label: "Backlog", hint: "1" },
    { value: "todo", label: "Todo", hint: "2" },
    { value: "progress", label: "In progress", hint: "3" },
    { value: "review", label: "In review", hint: "4" },
    { value: "done", label: "Done", hint: "5" },
    { value: "canceled", label: "Canceled", disabled: true },
  ];
  const projects: SelectOption<string>[] = [
    "slate v1",
    "mica",
    "tessera",
    "Home server",
    "Website",
    "Garage",
    "Travel video",
    "Split keyboard",
  ].map((name) => ({ value: name, label: name }));

  let status = $state("progress");
  let project: string | undefined = $state();
</script>

<Section
  title="Select"
  note="With icons and hints, searchable, empty, sizes and disabled. The last option is disabled."
>
  <div class="v3-row" style="align-items: end">
    <Select label="Status" showLabel options={statuses} bind:value={status}>
      {#snippet icon(option)}<StatusRing status={option.value} />{/snippet}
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
