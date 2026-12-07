<script lang="ts">
  import { labelHues } from "../../src";
  import Section from "./Section.svelte";

  const swatches = [
    "bg",
    "bg-subtle",
    "surface",
    "raised",
    "line",
    "line-strong",
    "text-3",
    "text-2",
    "text",
    "accent",
    "accent-soft",
    "danger-solid",
    "ok",
    "warn",
  ];
  const grays = Array.from({ length: 12 }, (_, i) => i + 1);
</script>

<Section title="Colors" note="Semantic colors, the gray scale and label hues.">
  <div class="v3-stack">
    <div class="swatches">
      {#each swatches as name (name)}
        <div class="swatch">
          <span style="background: var(--mica-{name})"></span>
          <code>{name}</code>
        </div>
      {/each}
    </div>
    <div class="scale">
      {#each grays as step (step)}
        <span style="background: var(--mica-gray-{step})" title="gray-{step}"
        ></span>
      {/each}
    </div>
    <div class="labels">
      {#each labelHues as hue (hue)}
        <span class="label" style="background: var(--mica-label-{hue}-soft)">
          <i style="background: var(--mica-label-{hue})"></i>{hue}
        </span>
      {/each}
    </div>
  </div>
</Section>

<style>
  .swatches,
  .labels {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-3);
  }
  .swatch {
    display: grid;
    gap: 6px;
    width: 76px;
  }
  .swatch span {
    height: 32px;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-md);
  }
  code {
    padding: 0;
    background: none;
    color: var(--mica-text-2);
    font: var(--mica-weight-medium) var(--mica-font-size-xs) /
      var(--mica-leading) var(--mica-font-mono);
  }
  .scale {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    height: 24px;
    overflow: hidden;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-md);
  }
  .label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 22px;
    padding: 0 8px;
    border-radius: var(--mica-radius-full);
    font: var(--mica-type-small);
  }
  .label i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
</style>
