<script lang="ts">
  import {
    SegmentedControl,
    StatusIcon,
    TimeGrid,
    CalendarBlock,
    addDays,
    addMinutes,
    toISODate,
    type Option,
    type TimeGridSlot,
  } from "../../src";
  import Section from "./Section.svelte";

  const today = toISODate(new Date());
  type Item = TimeGridSlot & {
    id: string;
    title: string;
    color?: string;
    task?: boolean;
  };
  let items = $state<Item[]>([
    { id: "1", title: "Pushups ×100", date: today, start: "07:30", task: true },
    {
      id: "2",
      title: "Design review",
      date: today,
      start: "10:00",
      minutes: 60,
      color: "red",
    },
    {
      id: "3",
      title: "Write the brief",
      date: today,
      start: "10:30",
      minutes: 90,
      task: true,
    },
    { id: "4", title: "Standup", date: today, start: "09:30", minutes: 15 },
    {
      id: "5",
      title: "Morning run",
      date: addDays(today, 1),
      start: "09:00",
      minutes: 45,
      color: "green",
    },
    {
      id: "6",
      title: "Team lunch",
      date: addDays(today, 1),
      start: "12:30",
      minutes: 60,
      color: "blue",
    },
    {
      id: "7",
      title: "Renew car insurance",
      date: addDays(today, -1),
      start: "15:00",
      task: true,
    },
    {
      id: "10",
      title: "Dentist check-up",
      date: today,
      start: "13:00",
      minutes: 30,
      color: "teal",
    },
    { id: "11", title: "Pay rent", date: addDays(today, 1), start: "08:00" },
    { id: "8", title: "Release day", date: today },
    { id: "9", title: "Read last year's brief", date: addDays(today, 1) },
  ]);

  const views: Option<string>[] = [
    { value: "1", label: "Day" },
    { value: "3", label: "3 days" },
    { value: "7", label: "Week" },
  ];
  let view = $state("3");
  const dates = $derived(
    Array.from({ length: Number(view) }, (_, i) =>
      addDays(today, i - (view === "1" ? 0 : 1)),
    ),
  );
  let selected = $state<string>();

  // Unscheduled things to drag onto the grid.
  let inbox = $state([
    { id: "i1", title: "Call the bank" },
    { id: "i2", title: "Plan the offsite" },
  ]);
  const type = "text/x-inbox-item";
  const find = (id: string) => items.find((i) => i.id === id)!;
</script>

{#snippet todo()}<StatusIcon status="todo" label="" />{/snippet}

<Section
  title="TimeGrid"
  note="Days as columns on an hour axis, with a line at now. Timed items are blocks as tall as their length, side by side where they overlap; items with no start sit in the all-day lane. It scrolls inside the height you give it, on mount to scrollTo or an hour before now. Drag a block to move it, its bottom edge to change its length (or hold Shift and use the arrows, and Alt, Shift and Up or Down; the move is made when you let go), and drag a chip onto the grid to schedule it."
>
  <div class="v3-stack">
    <div class="v3-row">
      <div>
        <SegmentedControl
          label="View"
          options={views}
          bind:value={view}
          size="sm"
        />
      </div>
      {#each inbox as item (item.id)}
        <span
          class="chip"
          role="listitem"
          draggable="true"
          ondragstart={(event) => event.dataTransfer?.setData(type, item.id)}
        >
          {item.title}
        </span>
      {/each}
    </div>
    <TimeGrid
      label="Calendar"
      class="grid"
      {dates}
      {items}
      {selected}
      scrollTo="07:00"
      id={(item) => item.id}
      place={(item) => item}
      title={(item) => item.title}
      onopen={(item) => (selected = item.id)}
      onmove={(item, to) => Object.assign(find(item.id), to)}
      onresize={(item, minutes) => (find(item.id).minutes = minutes)}
      canDrop={(event) => !!event.dataTransfer?.types.includes(type)}
      ondropslot={(slot, event) => {
        const id = event.dataTransfer?.getData(type);
        const from = inbox.find((i) => i.id === id);
        if (!from) return;
        inbox = inbox.filter((i) => i !== from);
        items.push({ ...from, ...slot, minutes: slot.start ? 30 : undefined });
      }}
    >
      {#snippet block(item, state)}
        <CalendarBlock
          title={item.title}
          start={state.slot.start}
          end={state.slot.start
            ? addMinutes(state.slot.start, state.slot.minutes ?? 30)
            : undefined}
          color={item.color}
          short={state.short}
          selected={state.selected}
          icon={item.task ? todo : undefined}
        />
      {/snippet}
    </TimeGrid>
  </div>
</Section>

<style>
  .chip {
    padding: var(--mica-space-1) var(--mica-space-2);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    font: var(--mica-type-small);
    cursor: grab;
  }
  .v3-stack :global(.grid) {
    height: 420px;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
</style>
