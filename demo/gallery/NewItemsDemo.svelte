<script lang="ts">
  import { ListRow, NewItemsPill, RelativeTime } from "../../src";
  import Section from "./Section.svelte";

  const loaded = Date.now();
  const min = 60_000;
  let next = 1;
  let rows = $state(
    Array.from({ length: 8 }, (_, i) => ({
      id: 100 - i,
      title: `Post ${100 - i}`,
      at: loaded - (i + 1) * 40 * min,
    })),
  );
  let waiting = $state<typeof rows>([]);
  let scroller: HTMLElement;

  function arrive() {
    waiting = [
      { id: 100 + next, title: `Post ${100 + next}`, at: Date.now() },
      ...waiting,
    ];
    next += 1;
  }
  function show() {
    rows = [...waiting, ...rows];
    waiting = [];
    scroller.scrollTo({ top: 0, behavior: "smooth" });
  }
  // Start with two waiting, so the pill shows.
  arrive();
  arrive();
</script>

<Section
  title="NewItemsPill"
  note="When new items arrive while someone is reading, the list doesn't move under them: a pill at the top says how many, and a press puts them in and scrolls up. It works the same with a mouse, a keyboard and a thumb. Screen readers hear the count politely."
>
  <div class="v3-stack">
    <div class="v3-row">
      <button class="v3-muted" onclick={arrive}>Something new arrives</button>
    </div>
    <div class="scroller" bind:this={scroller}>
      <NewItemsPill count={waiting.length} noun="posts" onclick={show} />
      <ul>
        {#each rows as row (row.id)}
          <ListRow>
            {row.title}
            {#snippet end()}<RelativeTime value={row.at} />{/snippet}
          </ListRow>
        {/each}
      </ul>
    </div>
  </div>
</Section>

<style>
  .scroller {
    min-width: 0;
    max-width: 560px;
    height: 260px;
    overflow-y: auto;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-surface);
  }
  ul {
    margin: 0;
    padding: var(--mica-space-4);
    list-style: none;
  }
</style>
