<script lang="ts">
  import { SegmentedControl, type Segment } from "../../src";
  import Section from "./Section.svelte";

  type View = "list" | "board";
  const views: Segment<View>[] = [
    { value: "list", label: "List" },
    { value: "board", label: "Board" },
  ];
  const ranges: Segment<string>[] = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "year", label: "Year", disabled: true },
  ];
  let view: View = $state("list");
  let range = $state("week");
</script>

<Section title="SegmentedControl" note="Arrow keys move between segments.">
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
  </div>
</Section>
