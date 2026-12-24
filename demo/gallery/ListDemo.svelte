<script lang="ts">
  import {
    Badge,
    Button,
    TextField,
    Checkbox,
    DateField,
    Icon,
    ListGroup,
    ListRow,
    Menu,
    Select,
    StatusIcon,
    TimeField,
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

  const statuses = [
    { value: "todo", label: "Todo" },
    { value: "in_progress", label: "In progress" },
    { value: "done", label: "Done" },
  ] as const;
  let status = $state<ItemStatus>("in_progress");
  let from = $state<string | undefined>("2027-03-02");
  let to = $state<string | undefined>("2027-03-04");
  let at = $state<string | undefined>();
  let due = $state<string | undefined>();
  let labels = $state<string[]>([]);
  const labelItems = $derived(
    ["Garden", "Weekend", "Tools"].map((label) => ({
      label,
      checked: labels.includes(label),
      keepOpen: true,
      onselect: () =>
        (labels = labels.includes(label)
          ? labels.filter((other) => other !== label)
          : [...labels, label]),
    })),
  );
</script>

<Section
  title="ListRow and ListGroup"
  note="Click a row to make it current. Click a group's title to collapse it. The last row renames in place without clipping its focus ring. In Shopping, a button with class mica-reveal shows only while the pointer or the focus is in its row, and always on touch screens."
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

<Section
  title="A thing's details"
  note="Small rows of an icon and a value, which is a quiet field. With one field, a press anywhere on the row goes to it. With several, each takes its own. An empty value shows its placeholder. The last row opens a menu: it takes the menu's trigger props, and is muted while it has no value. What else a value can have is a small text button on the second line."
>
  <ul class="list details">
    <ListRow size="sm">
      {#snippet leading()}<StatusIcon {status} label="" />{/snippet}
      <Select
        quiet
        label="Status"
        options={[...statuses]}
        bind:value={status}
      />
    </ListRow>
    {#snippet more()}
      <Button variant="ghost" size="sm" onclick={() => (at = "09:30")}>
        Add time
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onclick={() => ([from, to] = ["2027-03-01", "2027-03-05"])}
      >
        Whole week
      </Button>
    {/snippet}
    <ListRow size="sm" description={at ? undefined : more}>
      {#snippet leading()}<Icon name="calendar" />{/snippet}
      <DateField quiet label="First day" bind:value={from} />
      <span class="word">to</span>
      <DateField quiet label="Last day" bind:value={to} />
      {#if at}
        <TimeField quiet label="Start time" bind:value={at} />
      {/if}
    </ListRow>
    <ListRow size="sm">
      {#snippet leading()}<Icon name="flag" />{/snippet}
      <DateField
        quiet
        label="Due date"
        placeholder="Add due date"
        warnPast
        bind:value={due}
      />
    </ListRow>
    <Menu label="Labels" items={labelItems}>
      {#snippet trigger(props)}
        <ListRow
          size="sm"
          trigger={{
            ...props,
            "aria-label": `Labels: ${labels.join(", ") || "none"}`,
          }}
          muted={!labels.length}
        >
          {#snippet leading()}<Icon name="tag" />{/snippet}
          {labels.join(", ") || "Add labels"}
        </ListRow>
      {/snippet}
    </Menu>
  </ul>
</Section>

<style>
  .list {
    max-width: 640px;
  }
  .details {
    max-width: 400px;
    margin: 0;
    padding: 0;
    list-style: none;
    --mica-list-item-container: transparent;
  }
  .word {
    color: var(--mica-on-surface-variant);
  }
</style>
