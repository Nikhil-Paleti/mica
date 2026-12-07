<script lang="ts">
  import { Tabs, type TabItem } from "../../src";
  import Section from "./Section.svelte";

  const tabs: TabItem[] = [
    { value: "overview", label: "Overview" },
    { value: "activity", label: "Activity", count: 12 },
    { value: "files", label: "Files", count: 3 },
    { value: "billing", label: "Billing", disabled: true },
  ];
  let value = $state("activity");
</script>

<Section
  title="Tabs"
  note="Arrow keys move between tabs; the disabled one is skipped. Below: fill width."
>
  <div class="v3-stack">
    <Tabs {tabs} bind:value label="Project sections">
      {#snippet panel(tab)}
        <p class="v3-muted">The {tab} panel.</p>
      {/snippet}
    </Tabs>
    <Tabs
      tabs={tabs.slice(0, 3)}
      label="Project sections, full width"
      width="fill"
    >
      {#snippet panel(tab)}
        <p class="v3-muted">The {tab} panel.</p>
      {/snippet}
    </Tabs>
  </div>
</Section>
