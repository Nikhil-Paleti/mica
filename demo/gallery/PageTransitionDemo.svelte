<script lang="ts">
  import {
    Button,
    Card,
    Icon,
    ListRow,
    PageHeader,
    SegmentedControl,
    pageTransition,
  } from "../../src";
  import "../../src/prose.css";
  import Section from "./Section.svelte";

  const notes = [
    "What the site visit changed",
    "Why the shed faces east",
    "Paint that lasts outside",
    "Drainage along the fence",
    "Lights for the path",
    "Questions for the electrician",
    "Plants that like shade",
    "A roof that holds snow",
    "Storage for long boards",
    "Where the water tap goes",
  ].map((title, i) => ({ id: `note-${i + 1}`, title }));

  let view = $state("list");
  let openId = $state<string>();
  const at = $derived(notes.findIndex((note) => note.id === openId));
  const open = $derived(notes[at]);

  /** The row or card a note opens from. */
  const item = (id = openId) => ({ item: () => document.getElementById(id!) });

  const show = (id: string) =>
    pageTransition(
      view === "list" ? "forward" : "expand",
      () => (openId = id),
      item(id),
    );
  const back = () =>
    pageTransition(
      view === "list" ? "backward" : "collapse",
      () => (openId = undefined),
      item(),
    );
  const step = (by: 1 | -1) =>
    pageTransition(
      by > 0 ? "next" : "previous",
      () => (openId = notes[at + by]!.id),
    );
</script>

<Section
  title="Page transitions"
  note="pageTransition(kind, change) runs your change with one of Material's transitions. Open a row (it slides), a card (it grows), go to the next one, then back: the scroll and the focus return to where you were."
>
  <div class="app">
    <nav aria-label="Example">
      <Icon name="list" size="lg" label="Notes" />
    </nav>
    <main data-mica-page>
      {#if open}
        <PageHeader title={open.title} size="lg" sticky {back}>
          {#snippet actions()}
            <Button
              variant="ghost"
              label="Previous"
              disabled={at === 0}
              onclick={() => step(-1)}
            >
              {#snippet icon()}<Icon name="chevron-left" />{/snippet}
            </Button>
            <Button
              variant="ghost"
              label="Next"
              disabled={at === notes.length - 1}
              onclick={() => step(1)}
            >
              {#snippet icon()}<Icon name="chevron-right" />{/snippet}
            </Button>
          {/snippet}
        </PageHeader>
        <div class="text mica-prose large">
          {#each { length: 5 }, i (i)}
            <p>
              The slope is steeper than the drawings show, so the shed sits a
              meter further back. That gives the path a gentle turn and keeps
              the old pear tree where it is.
            </p>
          {/each}
        </div>
      {:else}
        <PageHeader title="Notes" sticky>
          {#snippet actions()}
            <SegmentedControl
              label="View"
              size="sm"
              options={[
                { value: "list", label: "Rows" },
                { value: "cards", label: "Cards" },
              ]}
              bind:value={view}
            />
          {/snippet}
        </PageHeader>
        {#if view === "list"}
          <ul>
            {#each notes as note (note.id)}
              <ListRow id={note.id} onclick={() => show(note.id)}>
                {note.title}
              </ListRow>
            {/each}
          </ul>
        {:else}
          <div class="cards">
            {#each notes as note (note.id)}
              <Card
                id={note.id}
                variant="filled"
                label={note.title}
                onclick={() => show(note.id)}
              >
                {note.title}
              </Card>
            {/each}
          </div>
        {/if}
      {/if}
    </main>
  </div>
</Section>

<style>
  .app {
    display: flex;
    height: 480px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-outline-variant);
    border-radius: var(--mica-shape-large);
    background: var(--mica-surface);
  }
  nav {
    padding: var(--mica-space-5) var(--mica-space-4);
    background: var(--mica-surface-container);
  }
  main {
    flex: 1;
    min-width: 0;
    overflow: auto;
  }
  ul {
    margin: 0;
    padding: var(--mica-space-2) var(--mica-space-4) var(--mica-space-4);
    list-style: none;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    grid-auto-rows: 112px;
    gap: var(--mica-space-4);
    padding: var(--mica-space-4);
  }
  .text {
    max-width: 60ch;
    padding: var(--mica-space-2) var(--mica-space-4) var(--mica-space-6);
  }
</style>
