<script lang="ts">
  import TabBar from "../TabBar.svelte";

  let {
    value = $bindable("today"),
    onchange,
  }: { value?: string; onchange?: (v: string) => void } = $props();
  const tabs = [
    { value: "today", label: "Today" },
    { value: "tasks", label: "Tasks", badge: 3 },
    { value: "habits", label: "Habits", badge: true },
  ];
</script>

<TabBar {tabs} bind:value {onchange}>
  {#snippet icon(tab, selected)}<svg data-selected={selected}>
      <title>{tab.value}</title>
    </svg>{/snippet}
</TabBar>
