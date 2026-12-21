<script lang="ts">
  import { Icon, TabBar, type IconName, type Tab } from "../../src";
  import Section from "./Section.svelte";

  const tabs: (Tab<string> & { icon: IconName })[] = [
    { value: "today", label: "Today", icon: "today" },
    { value: "issues", label: "Issues", badge: 3, icon: "inbox" },
    { value: "habits", label: "Habits", badge: true, icon: "target" },
    { value: "search", label: "Search", icon: "search" },
  ];
  let value = $state("today");
</script>

<Section
  title="TabBar"
  note="Material's navigation bar: the phone layout's main places, the current one's icon filled on its indicator. Shown inline here; apps fix it to the bottom of the screen."
>
  <div class="frame">
    <p class="v3-muted">{value}</p>
    <TabBar {tabs} bind:value floating={false} label="Main">
      {#snippet icon(tab, selected)}
        <Icon
          name={tabs.find((t) => t.value === tab.value)!.icon}
          size="xl"
          filled={selected}
        />
      {/snippet}
    </TabBar>
  </div>
</Section>

<style>
  .frame {
    display: grid;
    gap: var(--mica-space-4);
    max-width: 420px;
  }
  .frame p {
    justify-self: center;
  }
</style>
