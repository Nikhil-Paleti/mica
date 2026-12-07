<script lang="ts">
  import TreeRow from "../TreeRow.svelte";

  let {
    expanded = $bindable(true),
    onopen,
  }: { expanded?: boolean; onopen?: (id: string) => void } = $props();
</script>

<ul>
  <TreeRow
    bind:expanded
    toggleLabel="Sub-tasks of WRK-4"
    onclick={() => onopen?.("WRK-4")}
    id="row-4"
  >
    Profile the decoder kernel
  </TreeRow>
  {#if expanded}
    <TreeRow
      depth={1}
      onclick={() => onopen?.("WRK-5")}
      onparent={() =>
        document.querySelector<HTMLElement>("#row-4 .open")?.focus()}
    >
      Capture a trace
    </TreeRow>
  {/if}
  <TreeRow onclick={() => onopen?.("WRK-8")}>RBS rollout checklist</TreeRow>
</ul>
<p>expanded {expanded}</p>
