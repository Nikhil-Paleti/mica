<script lang="ts">
  import { Menu, type MenuItem } from "../../src";
  import Section from "../v3/Section.svelte";

  let showDone = $state(true);
  let showCanceled = $state(false);
  let sort = $state("due");

  const items: MenuItem[] = $derived([
    {
      label: "Show done",
      checked: showDone,
      keepOpen: true,
      onselect: () => (showDone = !showDone),
    },
    {
      label: "Show canceled",
      checked: showCanceled,
      keepOpen: true,
      onselect: () => (showCanceled = !showCanceled),
    },
    { separator: true },
    ...(["due", "priority", "created"] as const).map((key) => ({
      label: `Sort by ${key === "due" ? "due date" : key}`,
      checked: sort === key,
      radio: true,
      onselect: () => (sort = key),
    })),
    { separator: true },
    { label: "Copy link", keys: ["⌘", "L"], onselect: () => {} },
    { label: "Archive", keys: ["⌘", "⇧", "A"], onselect: () => {} },
  ]);
</script>

<Section
  title="Menu: checkable items and key caps"
  note="Ticks stay open with keepOpen; the radio set closes. Shortcuts are drawn with Kbd."
>
  <div class="v3-row">
    <Menu {items} label="View options">
      {#snippet trigger(props)}
        <button {...props} class="trigger">View</button>
      {/snippet}
    </Menu>
    <span class="v3-muted">
      Done {showDone ? "shown" : "hidden"}, canceled {showCanceled
        ? "shown"
        : "hidden"}, sorted by {sort}
    </span>
  </div>
</Section>

<style>
  .trigger {
    height: var(--mica-control-md);
    padding: 0 var(--mica-space-3);
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    color: var(--mica-text);
    font: var(--mica-type-label);
  }
</style>
