<script lang="ts">
  import Section from "./Section.svelte";
</script>

<Section title="Type" note="Geist and Geist Mono, from display down to small.">
  <div class="type">
    <p class="display">Display</p>
    <h1>Heading 1</h1>
    <h2>Heading 2</h2>
    <h3>Heading 3</h3>
    <h4>Heading 4</h4>
    <p class="body-lg">
      Body large, for reading. Geist at 15px with relaxed line height.
    </p>
    <p>
      Body, the default for app text. Press <kbd>⌘</kbd> <kbd>K</kbd> to open
      search, or see
      <a href="#top">the guidelines</a>. Inline <code>--mica-type-body</code> sits
      in the line.
    </p>
    <small>Small text for metadata and captions.</small>
    <pre><code
        >font: var(--mica-type-code);
const ids = ["WRK-41", "WRK-42"];</code
      ></pre>
  </div>
</Section>

<style>
  .type {
    display: grid;
    gap: var(--mica-space-3);
    justify-items: start;
    min-width: 0;
  }
  .type > * {
    margin: 0;
  }
  pre {
    max-width: 100%;
    overflow-x: auto;
  }
  .display {
    font: var(--mica-type-display);
    letter-spacing: var(--mica-tracking-tighter);
  }
  .body-lg {
    max-width: 60ch;
    font: var(--mica-type-body-lg);
  }
</style>
