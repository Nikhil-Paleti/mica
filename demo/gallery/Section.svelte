<script lang="ts">
  // One gallery entry: a caption, an optional line about it, and a card
  // holding the examples. Only the first pane shows the caption; the others
  // keep its space so the light and dark copies line up.
  import type { Snippet } from "svelte";
  import { getPane } from "./pane";

  let {
    title,
    note,
    plain = false,
    children,
  }: {
    title: string;
    note?: string;
    plain?: boolean;
    children: Snippet;
  } = $props();

  const pane = getPane();
</script>

<section>
  <div
    class="caption"
    class:ghost={!pane.primary}
    aria-hidden={!pane.primary || undefined}
  >
    <h2>{title}</h2>
    {#if note}<p class="note">{note}</p>{/if}
  </div>
  <div class:card={!plain}>
    {@render children()}
  </div>
</section>

<style>
  section {
    min-width: 0;
  }
  .ghost {
    visibility: hidden;
  }
  h2 {
    margin: 0 0 var(--mica-space-2);
    color: var(--mica-text);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
  }
  .note {
    max-width: var(--mica-content-width);
    margin: 0 0 var(--mica-space-3);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
  .card {
    min-width: 0;
    padding: var(--mica-space-5);
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-bg-subtle);
  }
  :global(.v3-row) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-4);
  }
  :global(.v3-stack) {
    display: grid;
    gap: var(--mica-space-4);
  }
  :global(.v3-muted) {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
</style>
