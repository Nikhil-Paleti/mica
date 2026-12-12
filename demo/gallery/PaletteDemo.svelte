<script lang="ts">
  import { Button, CommandPalette, Kbd, type Command } from "../../src";
  import Section from "./Section.svelte";
  import { getPane } from "./pane";

  const pane = getPane();

  let open = $state(false);
  let last = $state("nothing yet");
  const run = (what: string) => () => (last = what);
  const commands: Command[] = [
    {
      id: "new",
      label: "New issue",
      group: "Actions",
      keys: ["C"],
      run: run("New issue"),
    },
    {
      id: "project",
      label: "New project",
      group: "Actions",
      run: run("New project"),
    },
    {
      id: "theme",
      label: "Switch theme",
      group: "Actions",
      keywords: "dark light",
      run: run("Switch theme"),
    },
    {
      id: "inbox",
      label: "Go to Inbox",
      group: "Go to",
      keys: ["G", "I"],
      run: run("Go to Inbox"),
    },
    {
      id: "today",
      label: "Go to Today",
      group: "Go to",
      keys: ["G", "T"],
      run: run("Go to Today"),
    },
    {
      id: "habits",
      label: "Go to Habits",
      group: "Go to",
      run: run("Go to Habits"),
    },
    {
      id: "41",
      label: "Opaque issue panel",
      detail: "WRK-41",
      hint: "In progress",
      group: "Issues",
      run: run("Open WRK-41"),
      enterLabel: "Open",
      actions: [
        { modifier: "mod", label: "Open in panel", run: run("Panel WRK-41") },
        { modifier: "alt", label: "Copy link", run: run("Copy WRK-41") },
        { modifier: "shift", label: "Archive", run: run("Archive WRK-41") },
      ],
    },
    {
      id: "42",
      label: "Glass dropdowns",
      detail: "WRK-42",
      hint: "Todo",
      group: "Issues",
      run: run("Open WRK-42"),
      enterLabel: "Open",
      actions: [
        { modifier: "mod", label: "Open in panel", run: run("Panel WRK-42") },
        { modifier: "alt", label: "Copy link", run: run("Copy WRK-42") },
        { modifier: "shift", label: "Archive", run: run("Archive WRK-42") },
      ],
    },
  ];

  function onkeydown(event: KeyboardEvent) {
    if (!pane.primary) return;
    if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      open = !open;
    }
  }
</script>

<svelte:window {onkeydown} />

<Section
  title="CommandPalette"
  note="Type 'glass': each issue shows its state at the end of the row, and the hint row shows Enter, ⌘↵, ⌥↵ and ⇧↵ for the highlighted one."
>
  <div class="v3-row">
    <Button onclick={() => (open = true)}>Open palette</Button>
    <span class="v3-muted">
      or press <Kbd keys={["⌘", "K"]} /> · last: {last}
    </span>
  </div>
</Section>

<CommandPalette
  bind:open
  {commands}
  hints
  groups={["Actions", "Go to", "Issues"]}
/>
