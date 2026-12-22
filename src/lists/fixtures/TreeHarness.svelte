<script lang="ts">
  import TreeRow from "../TreeRow.svelte";

  let {
    expanded = $bindable(true),
    onopen,
    onfold,
  }: {
    expanded?: boolean;
    onopen?: (id: string) => void;
    onfold?: (expanded: boolean) => void;
  } = $props();
</script>

<ul>
  <TreeRow
    bind:expanded
    toggleLabel="Sub-tasks of ENG-4"
    onclick={() => onopen?.("ENG-4")}
    ontoggle={(next) => onfold?.(next)}
    dragId="ENG-4"
    id="row-4"
  >
    Draft the onboarding guide
  </TreeRow>
  {#if expanded}
    <TreeRow
      depth={1}
      onclick={() => onopen?.("ENG-5")}
      onparent={() =>
        document.querySelector<HTMLElement>("#row-4 .open")?.focus()}
    >
      Capture a trace
    </TreeRow>
  {/if}
  <TreeRow onclick={() => onopen?.("ENG-8")}>Release checklist</TreeRow>
</ul>
<p>expanded {expanded}</p>
