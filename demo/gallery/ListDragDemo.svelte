<script lang="ts">
  import {
    DragHandle,
    ListDrag,
    ListGroup,
    ListRow,
    StatusIcon,
    type ItemStatus,
    type ListMove,
  } from "../../src";
  import Section from "./Section.svelte";

  interface Issue {
    id: string;
    title: string;
    status: ItemStatus;
  }
  let issues = $state<Issue[]>([
    { id: "ENG-41", title: "Opaque issue panel", status: "in_progress" },
    { id: "ENG-42", title: "Glass dropdowns", status: "in_progress" },
    { id: "ENG-45", title: "Interaction patterns page", status: "todo" },
    { id: "ENG-46", title: "Board keyboard moves", status: "todo" },
    { id: "ENG-47", title: "Empty states", status: "todo" },
  ]);
  const groups: { key: ItemStatus; title: string }[] = [
    { key: "in_progress", title: "In progress" },
    { key: "todo", title: "Todo" },
  ];
  let open = $state("");

  /** Puts a row at its new place: the place counts the group's other rows. */
  function onmove({ id, to, index = Infinity }: ListMove) {
    const issue = issues.find((i) => i.id === id)!;
    const rest = issues.filter((i) => i !== issue);
    const status = (to as ItemStatus | undefined) ?? issue.status;
    const peers = rest.filter((i) => i.status === status);
    const before = peers[index];
    // Dropped on a header (no index): at the end of that group.
    rest.splice(before ? rest.indexOf(before) : rest.length, 0, {
      ...issue,
      status,
    });
    issues = rest;
  }

  let steps = $state(["Pick a date", "Book the venue", "Send invites"]);
</script>

<Section
  title="ListDrag"
  note="Drag a row to reorder it, or into the other group (hold it first on touch). Drop it on a group's header to move it into that group, even when the group is folded. Each row's handle works from the keyboard: Space picks the row up, the up and down arrows move it, on into the next group at an end, Space drops and Escape puts it back. A click that isn't a drag still opens the row."
>
  <div class="v3-stack">
    <div class="list">
      <ListDrag {onmove}>
        {#each groups as group (group.key)}
          {@const rows = issues.filter((issue) => issue.status === group.key)}
          <ListGroup key={group.key} title={group.title} count={rows.length}>
            {#snippet icon()}<StatusIcon
                status={group.key}
                label=""
              />{/snippet}
            {#each rows as issue (issue.id)}
              <ListRow
                dragId={issue.id}
                class="mica-reveal-scope"
                current={open === issue.id}
                onclick={() => (open = issue.id)}
              >
                {#snippet leading()}
                  <DragHandle reveal label="Move {issue.title}" />
                  <StatusIcon status={issue.status} />
                {/snippet}
                {issue.title}
                {#snippet end()}{issue.id}{/snippet}
              </ListRow>
            {/each}
          </ListGroup>
        {/each}
      </ListDrag>
    </div>
    <div class="list">
      <ListDrag
        handle
        onmove={({ id, index = 0 }) => {
          const rest = steps.filter((step) => step !== id);
          rest.splice(index, 0, id);
          steps = rest;
        }}
      >
        <ListGroup>
          {#each steps as step, i (step)}
            <ListRow dragId={step} size="sm">
              {#snippet leading()}
                <DragHandle label="Move {step}" />
              {/snippet}
              {i + 1}. {step}
            </ListRow>
          {/each}
        </ListGroup>
      </ListDrag>
    </div>
  </div>
</Section>

<style>
  .list {
    max-width: 640px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-medium);
    background: var(--mica-surface);
  }
</style>
