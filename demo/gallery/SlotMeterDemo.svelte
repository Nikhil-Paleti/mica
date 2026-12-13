<script lang="ts">
  import { Button, SlotMeter } from "../../src";
  import Section from "./Section.svelte";

  let active = $state(3);
</script>

<Section
  title="SlotMeter"
  note={'"n of cap" at a glance: a short bar per slot, the taken ones filled, and the count beside them. For any limit: things kept active at once, work in progress, seats. Slots past the cap show in danger, like every meter.'}
>
  <div class="v3-stack">
    <div class="v3-row">
      <SlotMeter value={active} max={4} label="Active" />
      <Button size="sm" onclick={() => (active = Math.max(0, active - 1))}>
        Fewer
      </Button>
      <Button size="sm" onclick={() => active++}>More</Button>
    </div>
    <SlotMeter value={2} max={5} label="In progress" color="blue" />
    <SlotMeter
      value={1}
      max={3}
      label="Seats taken"
      color="teal"
      format={(v, m) => `${v} of ${m} seats`}
    />
    <SlotMeter value={6} max={4} label="Over the cap" />
  </div>
</Section>
