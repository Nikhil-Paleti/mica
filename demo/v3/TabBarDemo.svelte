<script lang="ts">
  import { TabBar, type Tab } from "../../src";
  import Section from "./Section.svelte";

  const tabs: Tab<string>[] = [
    { value: "today", label: "Today" },
    { value: "issues", label: "Issues", badge: 3 },
    { value: "habits", label: "Habits", badge: true },
    { value: "search", label: "Search" },
  ];
  let value = $state("today");
</script>

<Section
  title="TabBar"
  note="The phone layout's main places. Shown inline here; apps float it at the bottom."
>
  <div class="frame">
    <p class="v3-muted">{value}</p>
    <TabBar {tabs} bind:value floating={false} label="Main">
      {#snippet icon(tab, selected)}
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill={selected ? "currentColor" : "none"}
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          {#if tab.value === "today"}<circle cx="10" cy="10" r="6.5" />
          {:else if tab.value === "issues"}<rect
              x="3.5"
              y="3.5"
              width="13"
              height="13"
              rx="3"
            />
          {:else if tab.value === "habits"}<path
              d="M10 16.5s-6-3.6-6-8a3.5 3.5 0 0 1 6-2.4 3.5 3.5 0 0 1 6 2.4c0 4.4-6 8-6 8z"
            />
          {:else}<circle cx="9" cy="9" r="5" /><path d="m13 13 3.5 3.5" />{/if}
        </svg>
      {/snippet}
    </TabBar>
  </div>
</Section>

<style>
  .frame {
    display: grid;
    gap: var(--mica-space-4);
    justify-items: center;
    max-width: 420px;
  }
</style>
