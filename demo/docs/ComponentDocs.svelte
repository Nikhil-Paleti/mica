<script lang="ts">
  // Usage and props for one component, under its demo on the docs site.
  import docs from "virtual:mica-props";
  import CopyButton from "./CopyButton.svelte";
  import { keyboard } from "./keyboard";
  import { touch } from "./touch";
  import { restNote, usage } from "./usage";

  let { name, heading = true }: { name: string; heading?: boolean } = $props();

  const doc = $derived(docs.find((d) => d.name === name));
  const snippet = $derived(doc ? usage(doc) : "");
  const rest = $derived(doc ? restNote(doc) : undefined);
  const keys = $derived(keyboard[name]);
  const gestures = $derived(touch[name]);
</script>

{#if doc}
  <section class="docs" aria-label={heading ? undefined : `${name} docs`}>
    {#if heading}<h2>{name}</h2>{/if}

    <h3>Usage</h3>
    <div class="snippet">
      <pre><code>{snippet}</code></pre>
      <div class="copy"><CopyButton text={snippet} label="Copy usage" /></div>
    </div>

    <h3>Props</h3>
    {#if doc.props.length}
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
              <th scope="col">Description</th>
            </tr>
          </thead>
          <tbody>
            {#each doc.props as prop (prop.name)}
              <tr>
                <td class="name">
                  <code>{prop.name}</code>
                  {#if prop.required}<span class="tag">required</span>{/if}
                  {#if prop.bindable}<span class="tag">bindable</span>{/if}
                </td>
                <td><code class="type">{prop.type}</code></td>
                <td>
                  {#if prop.default}<code>{prop.default}</code>{/if}
                </td>
                <td class="doc">{prop.doc ?? ""}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {:else}
      <p class="note">No props.</p>
    {/if}
    {#if rest}<p class="note">{rest}</p>{/if}

    {#if keys}
      <h3>Keyboard</h3>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Keys</th>
              <th scope="col">What they do</th>
            </tr>
          </thead>
          <tbody>
            {#each keys as [press, does], index (index)}
              <tr>
                <td class="name"><code>{press}</code></td>
                <td class="doc">{does}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}

    {#if gestures}
      <h3>Pointer and touch</h3>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Gesture</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {#each gestures as [gesture, does], index (index)}
              <tr>
                <td class="name">{gesture}</td>
                <td class="doc">{does}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
{/if}

<style>
  .docs {
    display: grid;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  h2 {
    margin: var(--mica-space-3) 0 0;
    font: var(--mica-type-h3);
  }
  h3 {
    margin: var(--mica-space-3) 0 0;
    color: var(--mica-text-3);
    font: var(--mica-type-label);
  }
  .snippet {
    display: flex;
    align-items: flex-start;
    min-width: 0;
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
    margin: 0;
    padding: var(--mica-space-3) var(--mica-space-4);
    overflow-x: auto;
    border: 0;
    border-radius: 0;
    background: none;
    font: var(--mica-type-small);
    font-family: var(--mica-font-mono);
  }
  code {
    font-family: var(--mica-font-mono);
    font-size: var(--mica-font-size-sm);
  }
  .scroll {
    overflow-x: auto;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font: var(--mica-type-small);
  }
  th {
    color: var(--mica-text-3);
    font-weight: var(--mica-weight-medium);
    text-align: left;
  }
  th,
  td {
    padding: var(--mica-space-2) var(--mica-space-3);
    border-bottom: 1px solid var(--mica-line);
    vertical-align: top;
  }
  tr:last-child td {
    border-bottom: 0;
  }
  .name {
    white-space: nowrap;
  }
  .type {
    color: var(--mica-text-2);
  }
  .tag {
    margin-left: var(--mica-space-1);
    color: var(--mica-text-3);
    font: var(--mica-type-caption);
  }
  .doc {
    min-width: 24ch;
    color: var(--mica-text-2);
  }
  .note {
    margin: 0;
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
</style>
