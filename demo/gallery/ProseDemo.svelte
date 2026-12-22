<script lang="ts">
  import "../../src/prose.css";
  import Section from "./Section.svelte";
</script>

<Section title="Prose" note={'Rendered Markdown inside class="mica-prose".'}>
  <div class="mica-prose" style="max-width: 60ch">
    <h2>Opaque issue panel</h2>
    <p>
      The panel shows the list through it. Make it <strong>solid</strong> and
      keep glass for menus only. See <a href="#top">the guidelines</a> and
      <code>--mica-surface</code>.
    </p>
    <ul>
      <li class="task">
        <input type="checkbox" checked disabled /> Use the surface token
      </li>
      <li class="task">
        <input type="checkbox" disabled /> Check it in dark mode
      </li>
    </ul>
    <blockquote>Glass only on floating things.</blockquote>
    <pre><code>import "mica/prose.css";</code></pre>
    <table>
      <thead><tr><th>Layer</th><th>Fill</th></tr></thead>
      <tbody>
        <tr><td>Panel</td><td>Solid</td></tr>
        <tr><td>Menu</td><td>Glass</td></tr>
      </tbody>
    </table>
  </div>
</Section>

<Section
  title="Reading size"
  note={'Add "large" for a page people read, like a long note: body-large text. Keep it to about 60 characters a line, as Material asks.'}
>
  <div class="mica-prose large" style="max-width: 60ch">
    <h2>What the site visit changed</h2>
    <p>
      The slope is steeper than the drawings show, so the shed sits a meter
      further back. That gives the path a gentle turn and keeps the old pear
      tree where it is.
    </p>
    <h3>Before the slab is poured</h3>
    <ul>
      <li>Mark the new corner posts and measure both diagonals.</li>
      <li>Ask the neighbor about the shared drain.</li>
    </ul>
    <blockquote>Measure twice, pour once.</blockquote>
  </div>
</Section>
