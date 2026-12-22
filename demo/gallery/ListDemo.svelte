<script lang="ts">
  import {
    Badge,
    Button,
    TextField,
    Checkbox,
    Icon,
    ListGroup,
    ListRow,
    StatusIcon,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  interface Issue {
    id: string;
    title: string;
    status: ItemStatus;
    label?: string;
    due?: string;
  }
  const issues: Issue[] = [
    {
      id: "ENG-41",
      title: "Opaque issue panel",
      status: "in_progress",
      label: "Bug",
      due: "Dec 8",
    },
    {
      id: "ENG-42",
      title: "Glass dropdowns",
      status: "in_progress",
      due: "Dec 9",
    },
    {
      id: "ENG-45",
      title: "Interaction patterns page",
      status: "todo",
      label: "Docs",
    },
    { id: "ENG-46", title: "Board keyboard moves", status: "todo" },
  ];
  let open = $state("ENG-41");
  let renaming = $state("Pack for the trip");
  let shopping = $state([
    { name: "Milk", done: true },
    { name: "Eggs", done: false },
    { name: "Coffee", done: false },
  ]);
</script>

<Section
  title="ListRow and ListGroup"
  note="Click a row to make it current (bar on the left). Click a group's title to collapse it. The last row renames in place without clipping its focus ring. In Shopping, a button with class mica-reveal shows only while the pointer or the focus is in its row, and always on touch screens."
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
            current={open === issue.id}
            data-issue={issue.id}
            onclick={() => (open = issue.id)}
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
          {#snippet end()}
            <Button
              variant="ghost"
              size="sm"
              class="mica-reveal"
              label="Remove {item.name}"
              onclick={() =>
                (shopping = shopping.filter((other) => other !== item))}
            >
              {#snippet icon()}<Icon name="close" />{/snippet}
            </Button>
          {/snippet}
        </ListRow>
      {/each}
      <ListRow>
        {#snippet leading()}
          <Checkbox shape="round" aria-label="Done" />
        {/snippet}
        <TextField label="Rename" hideLabel size="sm" bind:value={renaming} />
      </ListRow>
    </ListGroup>
  </div>
</Section>

<style>
  .list {
    max-width: 640px;
    overflow: hidden;
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface);
  }
</style>
