<script lang="ts">
  import {
    Button,
    Menu,
    StatusIcon,
    statusNames,
    type ItemStatus,
    type MenuItem,
  } from "../../src";
  import Section from "./Section.svelte";

  let last = $state("Nothing yet");
  const items: MenuItem[] = [
    { label: "Open", keys: "↵", onselect: () => (last = "Open") },
    {
      label: "Copy link",
      keys: ["⌘", "L"],
      onselect: () => (last = "Copy link"),
    },
    {
      label: "Duplicate",
      keys: ["⌘", "D"],
      onselect: () => (last = "Duplicate"),
    },
    {
      label: "New sub-issue",
      keys: [["N"], ["S"]],
      onselect: () => (last = "New sub-issue"),
    },
    { label: "Archive", disabled: true, onselect: () => {} },
    { separator: true },
    {
      label: "Move to project",
      keys: ["⇧", "M"],
      onselect: () => (last = "Move"),
    },
    { separator: true },
    {
      label: "Delete",
      keys: ["⌘", "⌫"],
      danger: true,
      onselect: () => (last = "Delete"),
    },
  ];

  const park: MenuItem[] = [
    { heading: "Park to free time" },
    {
      label: "Research",
      hint: "−2h",
      onselect: () => (last = "Park RL"),
    },
    {
      label: "Documentation",
      hint: "−1h 30m",
      onselect: () => (last = "Park Documentation"),
    },
    { label: "Reading", hint: "−45m", onselect: () => (last = "Park Reading") },
  ];

  const file: MenuItem[] = [
    { label: "Rename", icon: "edit", onselect: () => (last = "Rename") },
    { label: "Duplicate", icon: "copy", onselect: () => (last = "Duplicate") },
    { label: "Move to…", icon: "projects", onselect: () => (last = "Move") },
    { label: "Archive", icon: "archive", disabled: true, onselect: () => {} },
    { separator: true },
    {
      label: "Delete",
      icon: "trash",
      danger: true,
      onselect: () => (last = "Delete"),
    },
  ];

  let status = $state<ItemStatus>("in_progress");
  const statuses = $derived(
    (["todo", "in_progress", "in_review", "done"] as const).map((s) => ({
      label: statusNames[s],
      status: s,
      radio: true,
      checked: status === s,
      onselect: () => (status = s),
    })),
  );

  let place = $state("Home");
  const places: MenuItem[] = $derived(
    [
      { name: "Home", color: "green" },
      { name: "Studio", color: "purple" },
      { name: "Garage", color: "amber" },
    ].map((p) => ({
      label: p.name,
      chip: { color: p.color },
      radio: true,
      checked: place === p.name,
      onselect: () => (place = p.name),
    })),
  );

  let priority = $state("Medium");
  const grouped: MenuItem[] = $derived([
    { heading: "Move to" },
    { label: "Today", onselect: () => (last = "Today") },
    { label: "This week", onselect: () => (last = "This week") },
    { label: "Someday", onselect: () => (last = "Someday") },
    { separator: true },
    { heading: "Priority" },
    ...["High", "Medium", "Low"].map((p) => ({
      label: p,
      radio: true,
      checked: priority === p,
      onselect: () => (priority = p),
    })),
  ]);
</script>

<Section
  title="Menu"
  note="Shortcuts, a disabled item, separators and a danger item; aligned to start or end. Headings name the groups under them; a hint puts a muted value at the end of a row; an icon goes in front of the label, by name or from a snippet, and rows without one keep its space; a chip puts a small tile there; N then S is a key sequence. The row opens its menu on right-click, a held touch or Shift+F10."
>
  <div class="v3-row">
    <Menu label="Issue actions" {items}>
      {#snippet trigger(props)}
        <Button {...props}>Actions</Button>
      {/snippet}
    </Menu>
    <Menu label="More" {items} align="end">
      {#snippet trigger(props)}
        <Button {...props} variant="ghost" label="More">
          {#snippet icon()}
            <svg viewBox="0 0 24 24" fill="currentColor">
              <circle cx="5" cy="12" r="1.8" /><circle
                cx="12"
                cy="12"
                r="1.8"
              /><circle cx="19" cy="12" r="1.8" />
            </svg>
          {/snippet}
        </Button>
      {/snippet}
    </Menu>
    <Menu label="Plan" items={grouped}>
      {#snippet trigger(props)}
        <Button {...props}>With headings</Button>
      {/snippet}
    </Menu>
    <Menu label="Park" items={park}>
      {#snippet trigger(props)}
        <Button {...props}>With values</Button>
      {/snippet}
    </Menu>
    <Menu label="File" items={file}>
      {#snippet trigger(props)}
        <Button {...props}>With icons</Button>
      {/snippet}
    </Menu>
    <Menu label="Status" items={statuses}>
      {#snippet trigger(props)}
        <Button {...props}>With your own icons</Button>
      {/snippet}
      {#snippet icon(item)}<StatusIcon status={item.status} />{/snippet}
    </Menu>
    <Menu label="Place" items={places}>
      {#snippet trigger(props)}
        <Button {...props}>With tiles</Button>
      {/snippet}
    </Menu>
    <Menu label="Row actions" items={grouped} opensOn="context">
      {#snippet trigger(props)}
        <button {...props} type="button" class="row">
          Right-click or hold this row
        </button>
      {/snippet}
    </Menu>
    <span class="v3-muted">Last action: {last}</span>
  </div>
</Section>

<style>
  .row {
    height: var(--mica-row);
    padding: 0 var(--mica-space-3);
    border: var(--mica-line-width) dashed var(--mica-outline);
    border-radius: var(--mica-shape-small);
    background: none;
    color: var(--mica-on-surface-variant);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
  .row:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
</style>
