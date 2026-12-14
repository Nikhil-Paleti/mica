<script lang="ts">
  import { addIcons, BarList, IconChip, type BarItem } from "../../src";
  import { extraIcons } from "../../src/icons/extra";
  import Section from "./Section.svelte";

  // The activity icons used below come from mica/icons/extra.
  addIcons(extraIcons);

  const time = (m: number) =>
    m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`;

  const week: (BarItem & { icon: string })[] = [
    {
      id: "reading",
      label: "Reading",
      value: 250,
      split: 190,
      detail: "3h 10m work · 1h home",
      color: "purple",
      icon: "book",
    },
    {
      id: "garden",
      label: "Garden",
      value: 340,
      color: "green",
      icon: "drop",
    },
    {
      id: "language",
      label: "Language",
      value: 0,
      color: "blue",
      icon: "music",
      note: "Nothing in 9 days",
      noteColor: "warn",
    },
  ];

  const budgets: BarItem[] = [
    { id: "work", label: "Work", value: 2650, limit: 2400 },
    {
      id: "personal",
      label: "Personal",
      value: 330,
      split: 240,
      limit: 840,
      color: "teal",
    },
    {
      id: "side",
      label: "Side projects",
      value: 400,
      split: 200,
      limit: 300,
      color: "purple",
    },
  ];

  const sources: BarItem[] = [
    { id: "direct", label: "Direct", value: 1840 },
    { id: "search", label: "Search", value: 1210 },
    { id: "social", label: "Social", value: 380 },
  ];
</script>

<Section
  title="BarList"
  note="Named bars with their values, the longest full unless max says otherwise. A bar can split into a solid and a light part of one color, carry a short note under it, and mark a limit (a budget) with a tick, the part past it in the danger color. For time per area, visits per source, anything compared side by side."
>
  <div class="cols">
    <BarList label="Hours this week" items={week} format={time}>
      {#snippet leading(item)}
        <IconChip
          size="sm"
          icon={week.find((w) => w.id === item.id)?.icon}
          color={item.color}
        />
      {/snippet}
    </BarList>
    <BarList label="Visits by source" items={sources} />
    <BarList label="Hours against budget" items={budgets} format={time} />
  </div>
</Section>

<style>
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: var(--mica-space-8);
  }
</style>
