<script lang="ts">
  import { ListGroup, ListRow, RelativeTime } from "../../src";
  import Section from "./Section.svelte";

  const loaded = Date.now();
  const min = 60_000;
  const items = [
    { title: "New board firmware is out", at: loaded - 20_000 },
    { title: "Rover team posts its test drive", at: loaded - 42 * min },
    { title: "Paper on soft grippers", at: loaded - 3 * 60 * min },
    { title: "Weekly parts roundup", at: loaded - 2 * 24 * 60 * min },
    { title: "Camera module teardown", at: loaded - 19 * 24 * 60 * min },
  ];
</script>

<Section
  title="RelativeTime"
  note="How long ago something happened, said short (“3h ago”), with the full date and time in a tooltip and for screen readers. Past a week it shows the date. It follows the clock on its own; pass `now` to count from another time. It takes its colour from where it sits."
>
  <div class="v3-stack">
    <div class="list">
      <ListGroup title="Feed" count={items.length}>
        {#each items as item (item.title)}
          <ListRow>
            {item.title}
            {#snippet end()}
              <RelativeTime value={item.at} class="v3-muted" />
            {/snippet}
          </ListRow>
        {/each}
      </ListGroup>
    </div>
    <p class="v3-muted">
      Ahead: <RelativeTime value={loaded + 150 * min} />
    </p>
  </div>
</Section>

<style>
  .list {
    max-width: 560px;
  }
</style>
