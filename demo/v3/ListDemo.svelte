<script lang="ts">
  import {
    Badge,
    Checkbox,
    ListGroup,
    ListRow,
    StatusIcon,
    type Status,
  } from "../../src";
  import Section from "./Section.svelte";

  interface Issue {
    id: string;
    title: string;
    status: Status;
    label?: string;
    due?: string;
  }
  const issues: Issue[] = [
    {
      id: "WRK-41",
      title: "Opaque issue panel",
      status: "in_progress",
      label: "Bug",
      due: "Dec 8",
    },
    {
      id: "WRK-42",
      title: "Glass dropdowns",
      status: "in_progress",
      due: "Dec 9",
    },
    {
      id: "WRK-45",
      title: "Interaction patterns page",
      status: "todo",
      label: "Docs",
    },
    { id: "WRK-46", title: "Board keyboard moves", status: "todo" },
  ];
  let selected = $state("WRK-41");
  let shopping = $state([
    { name: "Milk", done: true },
    { name: "Eggs", done: false },
    { name: "Coffee", done: false },
  ]);
</script>

<Section
  title="ListRow and ListGroup"
  note="Click a group's title to collapse it."
>
  <div class="list">
    {#each ["in_progress", "todo"] as const as status (status)}
      {@const rows = issues.filter((issue) => issue.status === status)}
      <ListGroup
        title={status === "todo" ? "Todo" : "In progress"}
        count={rows.length}
      >
        {#snippet icon()}<StatusIcon {status} label="" />{/snippet}
        {#each rows as issue (issue.id)}
          <ListRow
            selected={selected === issue.id}
            onclick={() => (selected = issue.id)}
          >
            {#snippet leading()}<StatusIcon status={issue.status} />{/snippet}
            {issue.title}
            {#snippet description()}{issue.id}{/snippet}
            {#snippet end()}
              {#if issue.label}<Badge color="red">{issue.label}</Badge>{/if}
              {#if issue.due}<span class="v3-muted">{issue.due}</span>{/if}
            {/snippet}
          </ListRow>
        {/each}
      </ListGroup>
    {/each}
    <ListGroup
      title="Shopping"
      count={shopping.filter((item) => !item.done).length}
    >
      {#each shopping as item (item.name)}
        <ListRow muted={item.done}>
          {#snippet leading()}
            <Checkbox
              shape="round"
              bind:checked={item.done}
              aria-label={item.name}
            />
          {/snippet}
          {item.name}
        </ListRow>
      {/each}
    </ListGroup>
  </div>
</Section>

<style>
  .list {
    max-width: 640px;
    overflow: hidden;
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
  }
</style>
