<script lang="ts">
  import {
    ProgressCount,
    StatusIcon,
    TreeRow,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  interface Task {
    id: string;
    title: string;
    status: ItemStatus;
    kids?: Task[];
  }
  const tasks: Task[] = [
    {
      id: "ENG-4",
      title: "Draft the onboarding guide",
      status: "in_progress",
      kids: [
        {
          id: "ENG-5",
          title: "Collect questions from new starters",
          status: "done",
        },
        {
          id: "ENG-6",
          title: "Fix the broken links in the setup steps",
          status: "in_progress",
        },
        { id: "ENG-7", title: "Write release notes", status: "todo" },
      ],
    },
    {
      id: "ENG-8",
      title: "Release checklist",
      status: "todo",
      kids: [
        { id: "ENG-9", title: "Get sign-off from infra", status: "todo" },
        { id: "ENG-10", title: "Dry run on staging", status: "backlog" },
      ],
    },
    { id: "ENG-11", title: "Review the search PR", status: "todo" },
  ];
  let open = $state<Record<string, boolean>>({ "ENG-4": true, "ENG-8": false });
  let selected = $state("ENG-6");

  function focusRow(id: string) {
    document.querySelector<HTMLElement>(`#tree-${id} .open`)?.focus();
  }
</script>

<Section
  title="TreeRow"
  note="Left and Right fold and unfold; Left on a sub-task goes to its parent."
>
  <ul class="tree">
    {#each tasks as task (task.id)}
      <TreeRow
        id="tree-{task.id}"
        bind:expanded={
          () => (task.kids ? open[task.id] : undefined),
          (v) => (open[task.id] = !!v)
        }
        toggleLabel="Sub-tasks of {task.id}"
        selected={selected === task.id}
        onclick={() => (selected = task.id)}
      >
        {#snippet leading()}<StatusIcon status={task.status} />{/snippet}
        {task.title}
        {#snippet end()}
          {#if task.kids}
            <ProgressCount
              value={task.kids.filter((k) => k.status === "done").length}
              max={task.kids.length}
              label="Sub-tasks of {task.id}"
            />
          {/if}
          <span class="id">{task.id}</span>
        {/snippet}
      </TreeRow>
      {#if task.kids && open[task.id]}
        {#each task.kids as kid (kid.id)}
          <TreeRow
            id="tree-{kid.id}"
            depth={1}
            size="sm"
            muted={kid.status === "done"}
            selected={selected === kid.id}
            onclick={() => (selected = kid.id)}
            onparent={() => focusRow(task.id)}
          >
            {#snippet leading()}<StatusIcon status={kid.status} />{/snippet}
            {kid.title}
            {#snippet end()}<span class="id">{kid.id}</span>{/snippet}
          </TreeRow>
        {/each}
      {/if}
    {/each}
  </ul>
</Section>

<style>
  .tree {
    max-width: 640px;
    margin: 0;
    padding: 0;
    overflow: hidden;
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface);
    list-style: none;
  }
  .id {
    width: 52px;
    color: var(--mica-on-surface-variant);
    font-family: var(--mica-font-mono);
    text-align: right;
  }
</style>
