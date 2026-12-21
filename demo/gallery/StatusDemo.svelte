<script lang="ts">
  import {
    PriorityIcon,
    StatusIcon,
    priorityNames,
    statusNames,
    type ItemPriority,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  const statuses = Object.keys(statusNames) as ItemStatus[];
  const priorities: ItemPriority[] = [0, 1, 2, 3, 4];
</script>

<Section
  title="Status and priority icons"
  note="A tracked item's status (ItemStatus) and priority (ItemPriority), wherever they show: rows, cards, menus. Pass label=&quot;&quot; when the name is written beside the icon. Give StatusIcon a priority to tint its ring by it."
>
  <div class="v3-stack">
    <div class="v3-row">
      {#each statuses as status (status)}
        <span class="item">
          <StatusIcon {status} label="" />{statusNames[status]}
        </span>
      {/each}
    </div>
    <div class="v3-row">
      {#each priorities as priority (priority)}
        <span class="item">
          <StatusIcon status="todo" {priority} label="" /><StatusIcon
            status="in_progress"
            {priority}
            label=""
          /><StatusIcon status="waiting" {priority} label="" />{priorityNames[
            priority
          ]}
        </span>
      {/each}
    </div>
    <div class="v3-row">
      {#each priorities as priority (priority)}
        <span class="item">
          <PriorityIcon {priority} label="" />{priorityNames[priority]}
        </span>
      {/each}
    </div>
  </div>
</Section>

<style>
  .item {
    display: inline-flex;
    align-items: center;
    gap: var(--mica-space-2);
    font: var(--mica-type-body-medium);
    letter-spacing: var(--mica-tracking-body-medium);
  }
</style>
