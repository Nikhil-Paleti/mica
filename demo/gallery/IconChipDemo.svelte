<script lang="ts">
  import { addIcons, IconChip, type IconName } from "../../src";
  import { extraIcons } from "../../src/icons/extra";
  import Section from "./Section.svelte";

  // The activity icons used below come from mica/icons/extra.
  addIcons(extraIcons);

  const rows: { icon: IconName; color: string; name: string }[] = [
    { icon: "book", color: "purple", name: "Read 20 pages" },
    { icon: "dumbbell", color: "orange", name: "Work out" },
    { icon: "drop", color: "blue", name: "Drink water" },
    { icon: "pen", color: "teal", name: "Journal" },
    { icon: "music", color: "pink", name: "Practice a language" },
    { icon: "moon", color: "gray", name: "Screens off by 10" },
  ];
</script>

<Section
  title="IconChip"
  note="An icon on a soft tile of a label hue, in front of a name. xs 20 (menus and nav rows), sm 28, md 36, lg 52. The icon takes the hue's text shade, so it reads in both themes."
>
  <div class="v3-stack">
    <div class="list">
      {#each rows as row (row.name)}
        <div class="row">
          <IconChip icon={row.icon} color={row.color} />
          <span>{row.name}</span>
        </div>
      {/each}
    </div>
    <div class="v3-row">
      <IconChip icon="flame" color="amber" size="xs" />
      <IconChip icon="flame" color="amber" size="sm" />
      <IconChip icon="flame" color="amber" />
      <IconChip icon="flame" color="amber" size="lg" label="Streak" />
      <IconChip color="green" size="lg">🌿</IconChip>
      <IconChip color="red">A</IconChip>
      <IconChip color="blue" size="xs">W</IconChip>
      <span class="v3-muted">Four sizes, an emoji and letters</span>
    </div>
  </div>
</Section>

<style>
  .list {
    display: grid;
    max-width: 320px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--mica-space-3);
    padding: var(--mica-space-2) 0;
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    font: var(--mica-type-label);
  }
</style>
