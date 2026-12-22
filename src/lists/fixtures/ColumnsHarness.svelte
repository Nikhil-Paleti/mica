<script lang="ts">
  import ColumnRow from "../ColumnRow.svelte";
  import type { ListColumn } from "../columns.svelte";
  import ListColumns from "../ListColumns.svelte";
  import ListGroup from "../ListGroup.svelte";

  let {
    onopen,
    ondone,
    onparent,
    onfold,
  }: {
    onopen?: (id: string) => void;
    ondone?: (id: string) => void;
    onparent?: () => void;
    onfold?: (expanded: boolean) => void;
  } = $props();
  let expanded = $state(true);

  const columns: ListColumn[] = [
    { id: "done", width: "20px" },
    { id: "key", label: "ID", width: "64px" },
    { id: "title", label: "Title" },
    { id: "project", label: "Project", width: "120px", hideBelow: 1200 },
    { id: "due", label: "Due", width: "64px", align: "end", head: dueHead },
  ];
  const tasks = [
    { id: "41", title: "Opaque panel", project: "mica", due: "Dec 8" },
    { id: "42", title: "Glass dropdowns", project: "mica", due: "" },
  ];
</script>

{#snippet dueHead()}<b>When</b>{/snippet}

<ListColumns {columns}>
  <ListGroup title="In progress" count={2}>
    {#each tasks as task (task.id)}
      <ColumnRow
        data-id={task.id}
        current={task.id === "41"}
        onclick={() => onopen?.(task.id)}
      >
        {#snippet cell(column)}
          {#if column.id === "done"}
            <button type="button" onclick={() => ondone?.(task.id)}>
              Done {task.id}
            </button>
          {:else if column.id === "key"}ENG-{task.id}
          {:else if column.id === "title"}{task.title}
          {:else if column.id === "project"}{task.project}
          {:else}{task.due}{/if}
        {/snippet}
      </ColumnRow>
    {/each}
  </ListGroup>
  <ListGroup title="Tree" count={2}>
    <ColumnRow
      bind:expanded
      toggleLabel="Subtasks of ENG-50"
      ontoggle={(next) => onfold?.(next)}
      onclick={() => {}}
    >
      {#snippet cell(column)}{column.id === "title" ? "Parent" : ""}{/snippet}
    </ColumnRow>
    {#if expanded}
      <ColumnRow depth={1} {onparent} onclick={() => {}}>
        {#snippet cell(column)}{column.id === "title" ? "Child" : ""}{/snippet}
        {#snippet description()}<button type="button">
            In ENG-50
          </button>{/snippet}
      </ColumnRow>
    {/if}
  </ListGroup>
</ListColumns>
