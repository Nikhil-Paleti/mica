<script lang="ts">
  import type { Component } from "svelte";
  import { setPane } from "./pane";

  let {
    theme,
    primary,
    demo: Demo,
  }: { theme: "light" | "dark"; primary: boolean; demo: Component } = $props();

  // svelte-ignore state_referenced_locally
  setPane({ theme, primary });
</script>

<div class="pane" data-theme={theme}>
  <span class="tag">{theme}</span>
  <Demo />
</div>

<style>
  .pane {
    position: relative;
    min-width: 0;
    padding: var(--mica-space-5);
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-bg);
    color: var(--mica-text);
  }
  .tag {
    position: absolute;
    top: var(--mica-space-3);
    right: var(--mica-space-4);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-family: var(--mica-font-mono);
  }
</style>
