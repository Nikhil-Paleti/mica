<script lang="ts">
  import { Button, TimerBar } from "../../src";
  import Section from "./Section.svelte";

  let since = $state<number | undefined>(Date.now() - 754_000);
</script>

<Section title="TimerBar">
  <div style="max-width: 320px">
    {#if since}
      <TimerBar
        {since}
        tag="WRK-41"
        title="Opaque issue panel"
        onopen={() => {}}
        onstop={() => (since = undefined)}
      />
    {:else}
      <Button size="sm" onclick={() => (since = Date.now())}>
        Start timer
      </Button>
    {/if}
  </div>
</Section>
