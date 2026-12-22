<script lang="ts">
  import {
    Badge,
    ColumnRow,
    ListColumns,
    ListGroup,
    PriorityIcon,
    ProgressCount,
    StatusIcon,
    type ListColumn,
    type ItemPriority,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  interface Task {
    id: string;
    title: string;
    status: ItemStatus;
    priority: ItemPriority;
    label?: string;
    project: string;
    subtasks?: [number, number];
    due?: string;
  }
  const tasks: Task[] = [
    {
      id: "ENG-41",
      title: "Opaque task panel",
      status: "in_progress",
      priority: 1,
      label: "Bug",
      project: "mica",
      subtasks: [2, 5],
      due: "Dec 8",
    },
    {
      id: "ENG-42",
      title: "Glass dropdowns",
      status: "in_progress",
      priority: 2,
      project: "mica",
      due: "Dec 9",
    },
    {
      id: "ENG-45",
      title: "Interaction patterns page",
      status: "todo",
      priority: 3,
      label: "Docs",
      project: "infrastructure",
    },
    {
      id: "ENG-46",
      title: "Board keyboard moves",
      status: "todo",
      priority: 4,
      project: "beta",
      subtasks: [0, 3],
    },
  ];
  // The less a column matters, the higher its hideBelow.
  const columns: ListColumn[] = [
    { id: "priority", width: "24px" },
    { id: "key", label: "ID", width: "64px", hideBelow: 420 },
    { id: "status", width: "24px" },
    { id: "title", label: "Title" },
    // "content" fits the widest cell, so short labels take little room.
    { id: "label", label: "Labels", width: "content", hideBelow: 620 },
    {
      id: "project",
      label: "Project",
      width: "content",
      maxWidth: "4rem",
      hideBelow: 520,
    },
    { id: "subtasks", label: "Subtasks", width: "72px", hideBelow: 560 },
    { id: "due", label: "Due", width: "56px", align: "end" },
  ];
  let open = $state("ENG-41");
</script>

<Section
  title="ListColumns and ColumnRow"
  note="Rows that share one column grid under a row of column names. Each column can drop out below a list width (hideBelow), the least important first: narrow the window to watch Labels, Subtasks, Project and ID go. Labels and Project use a content width: each is as wide as its widest cell or header, Project up to 4rem, past which its text ends in an ellipsis."
>
  <div class="list">
    <ListColumns {columns}>
      {#each ["in_progress", "todo"] as const as status (status)}
        {@const rows = tasks.filter((task) => task.status === status)}
        <ListGroup
          title={status === "todo" ? "Todo" : "In progress"}
          count={rows.length}
          sticky
        >
          {#snippet icon()}<StatusIcon {status} />{/snippet}
          {#each rows as task (task.id)}
            <ColumnRow
              current={task.id === open}
              onclick={() => (open = task.id)}
            >
              {#snippet cell(column)}
                {#if column.id === "priority"}
                  <PriorityIcon priority={task.priority} />
                {:else if column.id === "key"}
                  <span class="mono">{task.id}</span>
                {:else if column.id === "status"}
                  <StatusIcon status={task.status} />
                {:else if column.id === "title"}
                  {task.title}
                {:else if column.id === "label"}
                  {#if task.label}<Badge
                      color={task.label === "Bug" ? "red" : "blue"}
                    >
                      {task.label}
                    </Badge>{/if}
                {:else if column.id === "project"}
                  {task.project}
                {:else if column.id === "subtasks"}
                  {#if task.subtasks}<ProgressCount
                      value={task.subtasks[0]}
                      max={task.subtasks[1]}
                      label="Subtasks of {task.id}"
                    />{/if}
                {:else}
                  {task.due ?? ""}
                {/if}
              {/snippet}
            </ColumnRow>
          {/each}
        </ListGroup>
      {/each}
    </ListColumns>
  </div>
</Section>

<style>
  .list {
    padding: var(--mica-space-2) var(--mica-space-4) var(--mica-space-4);
    border-radius: var(--mica-shape-large);
    background: var(--mica-surface);
  }
  .mono {
    font-family: var(--mica-font-mono);
  }
</style>
