<script lang="ts">
  import { DurationPicker, formatDuration } from "../../src";
  import Section from "./Section.svelte";

  let estimate = $state<number | undefined>(60);
  let budget = $state<number | undefined>(undefined);
</script>

<Section
  title="DurationPicker"
  note="A length of time in minutes: a preset in one press, or typed as 45m, 1h 30m, 1.5h, 90 or 1d. The typed text is read when you leave the field or press Enter."
>
  <div class="v3-stack">
    <DurationPicker
      label="Estimate"
      bind:value={estimate}
      description="How long you think it takes. 1d is 8 hours."
    />
    <span class="v3-muted">
      Value: {estimate === undefined ? "none" : `${estimate} minutes`}
    </span>
    <DurationPicker
      label="Weekly budget"
      size="sm"
      bind:value={budget}
      presets={[60, 120, 300, 600]}
      dayMinutes={0}
      placeholder="e.g. 3h"
      inline
      labelWidth="8rem"
    />
    <span class="v3-muted">
      Value: {budget === undefined ? "not set" : formatDuration(budget)}
    </span>
  </div>
</Section>
