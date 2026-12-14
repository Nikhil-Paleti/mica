<script lang="ts">
  import { CardDisclosure, Checkbox, ListRow, PriorityIcon } from "../../src";
  import Section from "./Section.svelte";

  let kids = $state([
    { id: "ENG-5", title: "Collect questions from new starters", done: true },
    {
      id: "ENG-6",
      title: "Fix the broken links in the setup steps",
      done: false,
    },
    { id: "ENG-7", title: "Write release notes", done: false },
  ]);
  let open = $state(true);
  const done = $derived(kids.filter((kid) => kid.done).length);
</script>

<Section
  title="CardDisclosure"
  note="The bar on a board card opens its sub-tasks inline; tick them without opening the card."
>
  <article class="card">
    <div class="top">
      <span class="id">ENG-4</span><PriorityIcon priority={2} />
    </div>
    <div class="title">Draft the onboarding guide</div>
    <CardDisclosure
      {done}
      total={kids.length}
      label="Sub-tasks of ENG-4"
      bind:open
    >
      {#each kids as kid (kid.id)}
        <ListRow size="sm" muted={kid.done}>
          {#snippet leading()}
            <Checkbox
              shape="round"
              size="sm"
              bind:checked={kid.done}
              aria-label="Done: {kid.title}"
            />
          {/snippet}
          {kid.title}
        </ListRow>
      {/each}
    </CardDisclosure>
  </article>
</Section>

<style>
  .card {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-2);
    width: 280px;
    padding: 10px 12px;
    border-radius: var(--mica-radius-lg);
    background: var(--mica-surface);
    box-shadow: inset 0 0 0 var(--mica-line-width) var(--mica-line);
  }
  .top {
    display: flex;
    justify-content: space-between;
  }
  .id {
    color: var(--mica-text-3);
    font: var(--mica-weight-medium) var(--mica-font-size-sm) / 1
      var(--mica-font-mono);
  }
  .title {
    font: var(--mica-type-label);
  }
</style>
