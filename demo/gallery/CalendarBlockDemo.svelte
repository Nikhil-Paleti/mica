<script lang="ts">
  import { CalendarBlock, StatusIcon } from "../../src";
  import Section from "./Section.svelte";
</script>

<Section
  title="CalendarBlock"
  note="A span of time on a calendar: a task, an event or tracked time. TimeGrid draws its items with it, and it works alone too. It fills the height it is given: short sets it on one line, the title giving way so the start time stays beside it in smaller type, color adds a soft fill and a bar, outline is for time that isn't a plan, and running writes a timer still going from its start to now. In a narrow column the title stays on one line and ends in an ellipsis, with the start alone under it; hover for the whole title."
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
    <div style="height: 22px">
      <CalendarBlock
        title="Tracking: inbox"
        start="16:05"
        running
        variant="outline"
        short
      />
    </div>
  </div>
  <div class="narrow">
    <div style="height: 64px">
      <CalendarBlock
        title="Design review with the team"
        start="10:00"
        end="11:00"
        color="red"
      />
    </div>
    <div style="height: 64px">
      <CalendarBlock title="Write the brief" start="10:30" end="12:00" />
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
  .narrow {
    display: flex;
    gap: var(--mica-space-1);
    margin-top: var(--mica-space-3);
  }
  /* Columns as narrow as a phone's week view: size containers, as in TimeGrid. */
  .narrow > div {
    width: 64px;
    container-type: size;
  }
</style>
