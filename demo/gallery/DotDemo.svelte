<script lang="ts">
  import {
    dotStates,
    ProgressRing,
    Stat,
    StatusDot,
    type DotState,
  } from "../../src";
  import Section from "./Section.svelte";

  const words: Record<DotState, string> = {
    ok: "Synced",
    busy: "Syncing",
    warn: "Sync delayed",
    error: "Offline",
    off: "Sync off",
  };
  let state = $state<DotState>("ok");
</script>

<Section
  title="Status dot and stats"
  note="StatusDot shows a state that changes on its own (sync, connection, a service) with a word for it; `live` announces changes. A label cut short by its space, or hidden, shows whole in a tooltip. Stat is one number with its label, a change and a line under it."
>
  <div class="v3-stack">
    <div class="v3-row">
      {#each dotStates as name (name)}
        <StatusDot state={name} label={words[name]} />
      {/each}
    </div>
    <div class="v3-row">
      <button
        class="v3-muted"
        onclick={() =>
          (state =
            dotStates[(dotStates.indexOf(state) + 1) % dotStates.length]!)}
      >
        Next state
      </button>
      <StatusDot {state} label={words[state]} live />
      <StatusDot {state} label={words[state]} hideLabel size="sm" />
      <span class="narrow">
        <StatusDot state="warn" label="Sync delayed: the server is slow" />
      </span>
    </div>
    <div class="stats">
      <Stat
        label="Done this week"
        value={12}
        unit="of 31"
        detail="Since Monday"
      >
        {#snippet aside()}<ProgressRing
            value={12}
            max={31}
            size={28}
          />{/snippet}
      </Stat>
      <Stat label="Focus time" value="4h 30m" change="+45m" trend="up" good />
      <Stat label="Open bugs" value={7} change="+2" trend="up" good={false} />
      <Stat label="Streak" value={18} unit="days" size="lg" />
    </div>
  </div>
</Section>

<style>
  .narrow {
    display: flex;
    width: 120px;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: var(--mica-space-4);
  }
</style>
