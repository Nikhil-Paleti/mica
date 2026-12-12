<script lang="ts">
  import { ListGroup, ListRow, Skeleton, SkeletonRows } from "../../src";
  import Section from "./Section.svelte";

  let loading = $state(true);
</script>

<Section
  title="Skeleton and SkeletonRows"
  note="Placeholders while data loads, in the shape of what will arrive, so the page doesn't jump. SkeletonRows matches ListRow (an icon or media in front, a description, a date at the end) and says “Loading” to screen readers once. Skeleton is one piece for other layouts. The pulse stops when motion is reduced."
>
  <div class="v3-stack">
    <div class="v3-row">
      <button class="v3-muted" onclick={() => (loading = !loading)}>
        {loading ? "Show the rows" : "Load again"}
      </button>
    </div>
    <div class="list">
      <ListGroup title="Feed">
        {#if loading}
          <SkeletonRows count={3} leading="media" description end />
        {:else}
          {#each ["New board firmware is out", "Rover team posts its test drive", "Paper on soft grippers"] as title (title)}
            <ListRow>
              {title}
              {#snippet description()}Robotics{/snippet}
              {#snippet end()}<span class="v3-muted">3h ago</span>{/snippet}
            </ListRow>
          {/each}
        {/if}
      </ListGroup>
    </div>
    <div class="list">
      <ListGroup title="Projects">
        <SkeletonRows count={3} leading="icon" size="sm" />
      </ListGroup>
    </div>
    <div class="card" aria-hidden="true">
      <Skeleton shape="block" height="120px" />
      <Skeleton width="70%" />
      <Skeleton width="40%" />
    </div>
  </div>
</Section>

<style>
  .list {
    max-width: 560px;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-3);
    max-width: 260px;
  }
</style>
