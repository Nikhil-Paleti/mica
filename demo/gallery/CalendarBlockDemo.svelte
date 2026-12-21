<script lang="ts">
  import { CalendarBlock, StatusIcon } from "../../src";
  import Section from "./Section.svelte";
</script>

<Section
  title="CalendarBlock"
  note="A span of time on a calendar: a task, an event or tracked time. TimeGrid draws its items with it, and it works alone too. It fills the height it is given: short sets it on one line, the title giving way so the start time stays beside it in smaller type, color adds a soft fill and a bar, outline is for time that isn't a plan."
>
  <div class="day">
    <div style="height: 40px">
      <CalendarBlock title="Pushups ×100" start="07:30" overdue>
        {#snippet icon()}<StatusIcon status="todo" priority={1} />{/snippet}
      </CalendarBlock>
    </div>
    <div style="height: 64px">
      <CalendarBlock
        title="Design review"
        start="10:00"
        end="11:30"
        color="red"
      />
    </div>
    <div style="height: 22px">
      <CalendarBlock title="Standup" start="11:30" end="11:45" short />
    </div>
    <div style="height: 22px">
      <CalendarBlock
        title="Sync with the platform team about the launch"
        start="12:00"
        end="12:30"
        short
      />
    </div>
    <div style="height: 48px">
      <CalendarBlock
        title="Review pull request"
        start="14:00"
        end="15:00"
        selected
      >
        {#snippet icon()}<StatusIcon
            status="in_progress"
            priority={2}
          />{/snippet}
      </CalendarBlock>
    </div>
    <div style="height: 48px">
      <CalendarBlock
        title="Tracked: release notes"
        start="15:00"
        end="15:50"
        variant="outline"
        color="teal"
      />
    </div>
  </div>
</Section>

<style>
  .day {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-1);
    max-width: 220px;
  }
</style>
