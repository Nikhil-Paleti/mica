<script lang="ts">
  // An entry's demo as source an app can copy, under the demo. Closed until
  // asked for; the code is in the page either way, for crawlers.
  import CopyButton from "./CopyButton.svelte";

  let { source }: { source: string } = $props();
</script>

<details>
  <summary>Example source</summary>
  <div class="snippet">
    <pre><code>{source}</code></pre>
    <div class="copy"><CopyButton text={source} label="Copy example" /></div>
  </div>
</details>

<style>
  details {
    min-width: 0;
  }
  summary {
    width: fit-content;
    padding: var(--mica-space-1) 0;
    color: var(--mica-text-3);
    font: var(--mica-type-label);
    cursor: pointer;
  }
  summary:hover {
    color: var(--mica-text);
  }
  summary:focus-visible {
    border-radius: var(--mica-radius-sm);
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .snippet {
    display: flex;
    align-items: flex-start;
    min-width: 0;
    margin-top: var(--mica-space-2);
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg-subtle);
  }
  .copy {
    flex: none;
    padding: var(--mica-space-1);
  }
  pre {
    flex: 1;
    min-width: 0;
    max-height: 32rem;
    margin: 0;
    padding: var(--mica-space-3) var(--mica-space-4);
    overflow: auto;
    font: var(--mica-type-small);
    font-family: var(--mica-font-mono);
  }
  code {
    font-family: var(--mica-font-mono);
    font-size: var(--mica-font-size-sm);
  }
</style>
