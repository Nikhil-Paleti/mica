<script lang="ts">
  import { SegmentedControl, type Option } from "../../src";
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
  note="Arrow keys move between segments. A hint is the segment's key, shown in a tooltip on hover and keyboard focus."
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
          {#if segment.value === "list"}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path d="M3 4h10M3 8h10M3 12h10" />
            </svg>
          {:else}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <rect x="2.5" y="3" width="4" height="10" rx="1" /><rect
                x="9.5"
                y="3"
                width="4"
                height="7"
                rx="1"
              />
            </svg>
          {/if}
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
