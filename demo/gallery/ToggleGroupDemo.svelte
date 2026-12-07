<script lang="ts">
  import { ToggleGroup, type ToggleItem } from "../../src";
  import Section from "./Section.svelte";

  const views: ToggleItem[] = [
    { value: "list", label: "List", icon: "list" },
    { value: "board", label: "Board", icon: "board" },
    { value: "calendar", label: "Calendar", icon: "calendar" },
  ];
  const days: ToggleItem[] = [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
  ].map((day) => ({ value: day.toLowerCase(), label: day }));
  const marks: ToggleItem[] = [
    { value: "star", label: "Starred", icon: "star" },
    { value: "flag", label: "Flagged", icon: "flag" },
    { value: "archive", label: "Archived", icon: "archive", disabled: true },
  ];
  let view = $state("board");
  let on = $state(["mon", "wed", "fri"]);
  let marked = $state<string[]>(["star"]);
</script>

<Section
  title="ToggleGroup"
  note="One at a time (a string) or several (an array). Arrow keys move; Space or Enter presses."
>
  <div class="v3-stack">
    <div class="v3-row">
      <ToggleGroup label="View" items={views} bind:value={view} />
      <ToggleGroup label="View" items={views} bind:value={view} iconOnly />
    </div>
    <ToggleGroup label="Repeat on" items={days} bind:value={on} size="sm" />
    <ToggleGroup label="Marks" items={marks} bind:value={marked} iconOnly />
    <span class="v3-muted">View {view || "none"}; repeats {on.join(", ")}</span>
  </div>
</Section>
