<script lang="ts">
  import Tabs, { type TabItem } from "../Tabs.svelte";

  let { manual = false }: { manual?: boolean } = $props();
  const tabs: TabItem[] = [
    { value: "overview", label: "Overview" },
    { value: "activity", label: "Activity", count: 12 },
    { value: "billing", label: "Billing", disabled: true },
    { value: "files", label: "Files" },
  ];
  let value = $state<string>();
</script>

<Tabs {tabs} bind:value label="Project sections" {manual}>
  {#snippet panel(tab)}<p>Panel {tab}</p>{/snippet}
</Tabs>
<p>value {value ?? "none"}</p>
