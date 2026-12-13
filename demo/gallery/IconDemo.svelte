<script lang="ts">
  import { addIcons, AppMark, Icon, iconNames } from "../../src";
  import { extraIconNames, extraIcons } from "../../src/icons/extra";
  import logo from "../../src/logo/favicon.svg";
  import Section from "./Section.svelte";

  addIcons({ leaf: "M5 19c0-8 5-14 14-14 0 9-6 14-14 14ZM5 19l7-7" });
  // How an app adds the extra icons; in 0.13 they are also still built in.
  addIcons(extraIcons);
  const extra = new Set<string>(extraIconNames);
  const main = iconNames.filter((name) => !extra.has(name));
</script>

<Section
  title="Icons and app marks"
  note="One stroke set on a 24px grid, drawn in currentColor. Apps add their own glyphs with addIcons() (leaf below is added by this page). AppMark is the slot for an app's own mark, with an icon, an image or the first letter as fallbacks. The last image doesn't load, so its letter shows."
>
  <div class="grid">
    {#each [...main, "leaf"] as name (name)}
      <div class="cell" title={name}>
        <Icon {name} size="lg" />
        <small>{name}</small>
      </div>
    {/each}
  </div>
  <p class="v3-muted">
    Extra icons for activities and hobbies, from mica/icons/extra (add them with
    addIcons(extraIcons)):
  </p>
  <div class="grid">
    {#each extraIconNames as name (name)}
      <div class="cell" title={name}>
        <Icon {name} size="lg" />
        <small>{name}</small>
      </div>
    {/each}
  </div>
  <div class="v3-row">
    <AppMark name="mica" size="lg">
      {#snippet mark()}
        <svg viewBox="0 0 32 32" fill="currentColor">
          <path d="M9 4h14l7 12-7 12H9L2 16Z" opacity=".55" />
          <path d="M11 9h10l4 7-4 7H11l-4-7Z" />
        </svg>
      {/snippet}
    </AppMark>
    <AppMark name="slate" size="lg" icon="checklist" />
    <AppMark name="tessera" size="lg" color="teal" />
    <AppMark name="garden" size="lg" icon="leaf" color="green" />
    <AppMark name="mica" size="lg" bare icon="layers" />
    <AppMark name="photos" size="lg" src={logo} color="gray" />
    <AppMark name="notes" size="lg" src="/missing-mark.png" color="purple" />
  </div>
</Section>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
    gap: var(--mica-space-1);
    margin-bottom: var(--mica-space-4);
  }
  .cell {
    display: grid;
    justify-items: center;
    gap: var(--mica-space-1);
    padding: var(--mica-space-2) 0;
    color: var(--mica-text);
  }
  small {
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-xs);
  }
</style>
