<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> & {
    text: string;
    /** [start, end) ranges to mark, from `match()`. */
    ranges?: [number, number][];
    class?: ClassValue;
    /** The root element, for measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    text,
    ranges = [],
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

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

<!-- display: contents, so the text lays out as if the span weren't there. -->
<span {...rest} bind:this={ref} class={["mica-highlight", className]}>
  {#each parts as part, index (index)}{#if part.hit}<mark
        class="mica-highlight-mark"
      >
        {part.text}
      </mark>{:else}{part.text}{/if}{/each}
</span>

<style>
  @layer mica {
    .mica-highlight {
      display: contents;
    }
    .mica-highlight-mark {
      padding: 0;
      background: none;
      color: inherit;
      font-weight: var(--mica-weight-semibold);
      text-decoration: underline;
      text-decoration-color: var(--mica-accent);
      text-decoration-thickness: 1.5px;
      text-underline-offset: 2px;
    }
  }
</style>
