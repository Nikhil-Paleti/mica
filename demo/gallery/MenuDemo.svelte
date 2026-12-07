<script lang="ts">
  import { Button, Menu, type MenuItem } from "../../src";
  import Section from "./Section.svelte";

  let last = $state("Nothing yet");
  const items: MenuItem[] = [
    { label: "Open", shortcut: "↵", onselect: () => (last = "Open") },
    {
      label: "Copy link",
      shortcut: "⌘L",
      onselect: () => (last = "Copy link"),
    },
    {
      label: "Duplicate",
      shortcut: "⌘D",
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
      shortcut: "⇧M",
      onselect: () => (last = "Move"),
    },
    { separator: true },
    {
      label: "Delete",
      shortcut: "⌘⌫",
      danger: true,
      onselect: () => (last = "Delete"),
    },
  ];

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
  note="Shortcuts, a disabled item, separators and a danger item; aligned to start or end. Headings name the groups under them; N then S is a key sequence."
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
    <span class="v3-muted">Last action: {last}</span>
  </div>
</Section>
