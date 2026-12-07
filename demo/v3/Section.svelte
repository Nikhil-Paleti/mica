<script lang="ts">
  // A playground section for the v0.3.0 components: a caption, an optional
  // line about it, and a card holding the examples.
  import type { Snippet } from "svelte";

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
</script>

<section>
  <h2>{title}</h2>
  {#if note}<p class="note">{note}</p>{/if}
  <div class:card={!plain}>
    {@render children()}
  </div>
</section>

<style>
  h2 {
    margin: 0 0 var(--mica-space-3);
    color: var(--mica-text-2);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
  }
  .note {
    margin: calc(-1 * var(--mica-space-2)) 0 var(--mica-space-3);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
  .card {
    padding: var(--mica-space-6);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-bg-subtle);
  }
  .card :global(.v3-row) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-4);
  }
  .card :global(.v3-stack) {
    display: grid;
    gap: var(--mica-space-4);
  }
  .card :global(.v3-muted) {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
</style>
