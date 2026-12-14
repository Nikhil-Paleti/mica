<script lang="ts">
  import { Button, ListRow, TimerBar, TimerToggle } from "../../src";
  import Section from "./Section.svelte";

  let since = $state<number | undefined>(Date.now() - 754_000);

  const rows = [
    { tag: "ENG-41", title: "Opaque issue panel" },
    { tag: "ENG-42", title: "Board drag on touch screens" },
    { tag: "OPS-7", title: "Renew the domain" },
  ];
  let timing = $state<string | null>("ENG-41");
</script>

<Section title="TimerBar">
  <div style="max-width: 320px">
    {#if since}
      <TimerBar
        {since}
        tag="ENG-41"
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

<Section title="TimerToggle">
  <div style="max-width: 420px">
    {#each rows as row (row.tag)}
      <ListRow class="mica-reveal-scope" onclick={() => {}}>
        {row.title}
        {#snippet end()}
          <TimerToggle
            reveal
            running={timing === row.tag}
            label="Timer for {row.tag}"
            onchange={(on) => (timing = on ? row.tag : null)}
          />
        {/snippet}
      </ListRow>
    {/each}
  </div>
  <div style="display: flex; gap: 8px; margin-top: 12px">
    <TimerToggle running={false} label="Start" size="md" />
    <TimerToggle running label="Stop" size="md" />
  </div>
</Section>
