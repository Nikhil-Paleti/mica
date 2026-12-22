<script lang="ts">
  import { Button, ChipSet, FilterChip, type Option } from "../../src";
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
