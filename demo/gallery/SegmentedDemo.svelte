<script lang="ts">
  import { Icon, SegmentedControl, type Option } from "../../src";
  import Section from "./Section.svelte";

  type View = "list" | "board";
  const views: Option<View>[] = [
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
  ];
  const ranges: Option<string>[] = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "year", label: "Year", disabled: true },
  ];
  const spaces: Option<string>[] = [
    { value: "work", label: "Work", hint: "1" },
    { value: "personal", label: "Personal", hint: "2" },
    { value: "all", label: "All", hint: "3" },
  ];
  let view: View = $state("list");
  let space = $state("work");
  let range = $state("week");
</script>

<Section
  title="SegmentedControl"
  note="Material's connected buttons. The picked one has a filled icon, or a check when it has none. Arrow keys move between them. A hint is the segment's key, shown in a tooltip on hover and keyboard focus."
>
  <div class="v3-stack" style="max-width: 360px">
    <div class="v3-row">
      <SegmentedControl
        label="View"
        options={views}
        bind:value={view}
        size="sm"
      />
      <SegmentedControl label="View" options={views} bind:value={view} iconOnly>
        {#snippet icon(segment)}
          <Icon name={segment.value} filled={segment.value === view} />
        {/snippet}
      </SegmentedControl>
      <span class="v3-muted">{view}</span>
    </div>
    <SegmentedControl label="Range" options={ranges} bind:value={range} fill />
    <div class="v3-row">
      <SegmentedControl label="Space" options={spaces} bind:value={space} />
    </div>
  </div>
</Section>
