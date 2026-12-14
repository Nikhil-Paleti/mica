<script lang="ts">
  interface Props {
    text: string;
    /** [start, end) ranges to mark, from `match()`. */
    ranges?: [number, number][];
  }

  let { text, ranges = [] }: Props = $props();

  const parts = $derived.by(() => {
    const out: { text: string; hit: boolean }[] = [];
    let at = 0;
    for (const [start, end] of ranges) {
      if (start > at) out.push({ text: text.slice(at, start), hit: false });
      out.push({ text: text.slice(start, end), hit: true });
      at = end;
    }
    if (at < text.length) out.push({ text: text.slice(at), hit: false });
    return out;
  });
</script>

{#each parts as part, index (index)}{#if part.hit}<mark class="mica-highlight">
      {part.text}
    </mark>{:else}{part.text}{/if}{/each}

<style>
  mark {
    padding: 0;
    background: none;
    color: inherit;
    font-weight: var(--mica-weight-semibold);
    text-decoration: underline;
    text-decoration-color: var(--mica-accent);
    text-decoration-thickness: 1.5px;
    text-underline-offset: 2px;
  }
</style>
