<script lang="ts">
  import {
    Button,
    ChipSet,
    FilterChip,
    PriorityIcon,
    priorityNames,
    StatusIcon,
    type ItemPriority,
    type ItemStatus,
    type Option,
  } from "../../src";
  import Section from "./Section.svelte";

  type Kind = "docs" | "slides" | "sheets" | "images";
  const kinds: Option<Kind>[] = [
    { value: "docs", label: "Docs", hint: "12" },
    { value: "slides", label: "Slides", hint: "4" },
    { value: "sheets", label: "Sheets", hint: "7" },
    { value: "images", label: "Images", hint: "31" },
  ];
  const owners = ["Anyone", "Me", "Not me"].map((o) => ({
    value: o,
    label: o,
  }));
  const dates = ["Today", "Last 7 days", "Last 30 days"].map((d) => ({
    value: d,
    label: d,
  }));

  const statuses: Option<ItemStatus>[] = [
    { value: "todo", label: "Todo", hint: "8" },
    { value: "in_progress", label: "In progress", hint: "3" },
    { value: "in_review", label: "In review", hint: "2" },
    { value: "done", label: "Done", hint: "12" },
  ];
  const priorities = ([1, 2, 3, 4, 0] as const).map(
    (p): Option<ItemPriority> => ({ value: p, label: priorityNames[p] }),
  );
  const places: Option[] = [
    { value: "home", label: "Home", icon: "home" },
    { value: "shared", label: "Shared", icon: "user" },
    { value: "none", label: "No place" },
  ];
  let status = $state<ItemStatus[]>(["in_progress", "done"]);
  let priority = $state<ItemPriority[]>([]);
  let place = $state<string>();

  let kind = $state<Kind[]>(["slides", "sheets"]);
  let owner = $state<string>();
  const labels = ["Design", "Research", "Travel"].map((l) => ({
    value: l,
    label: l,
  }));
  let label = $state<string[]>([]);
  let modified = $state<string | undefined>("Last 7 days");
</script>

<Section
  title="FilterChip"
  note="Outlined with an arrow while off; on, it is filled, shows what is picked and gets an x that clears it. An array as its value lets several be picked, and the menu stays open; a single value closes it. Three or more show as a count. On a phone a bottom sheet takes the menu's place."
>
  <div class="chips">
    <FilterChip label="Type" options={kinds} bind:value={kind} />
    <FilterChip label="Owner" options={owners} bind:value={owner} />
    <FilterChip label="Modified" options={dates} bind:value={modified} />
  </div>
</Section>

<Section
  title="With icons"
  note="An icon in front of each option, drawn by a snippet or named by the option. An option without one keeps the space."
>
  <div class="chips">
    <FilterChip label="Status" options={statuses} bind:value={status}>
      {#snippet icon(option)}<StatusIcon status={option.value} />{/snippet}
    </FilterChip>
    <FilterChip label="Priority" options={priorities} bind:value={priority}>
      {#snippet icon(option)}<PriorityIcon priority={option.value} />{/snippet}
    </FilterChip>
    <FilterChip label="Place" options={places} bind:value={place} />
  </div>
</Section>

<Section
  title="ChipSet"
  note="A row of chips, 8px apart, on one line that scrolls sideways when it doesn't fit. The arrow keys move along it. Anything can sit in it, like a button that clears every filter."
>
  <div class="narrow">
    <ChipSet label="Filters">
      <FilterChip label="Type" options={kinds} bind:value={kind} />
      <FilterChip label="Owner" options={owners} bind:value={owner} />
      <FilterChip label="Modified" options={dates} bind:value={modified} />
      <FilterChip label="Label" options={labels} bind:value={label} />
      <Button
        variant="ghost"
        size="sm"
        onclick={() => {
          kind = [];
          owner = modified = undefined;
          label = [];
        }}
      >
        Clear all
      </Button>
    </ChipSet>
  </div>
</Section>

<Section title="Disabled">
  <div class="chips">
    <FilterChip label="Owner" options={owners} value={undefined} disabled />
    <FilterChip label="Modified" options={dates} value="Today" disabled />
  </div>
</Section>

<style>
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-2);
  }
  .narrow {
    max-width: 360px;
  }
</style>
