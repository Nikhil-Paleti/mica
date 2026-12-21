<script lang="ts">
  import { Button, Menu, Panel, Select, type MenuItem } from "../../src";
  import Section from "./Section.svelte";

  let status = $state("progress");
  const items: MenuItem[] = [
    { label: "Copy link", keys: ["⌘", "L"], onselect: () => {} },
    { label: "Delete", danger: true, onselect: () => {} },
  ];
</script>

<Section
  title="Panel"
  note="Solid, with title, actions and close. The list behind never shows through; a long title wraps. With color, a panel is tinted to call it out."
>
  <div class="tints">
    <Panel title="Streak at risk" color="warn">
      Two habits left today, and the reading streak ends at midnight.
    </Panel>
    <Panel title="All done" color="ok">
      Every habit for today is checked off.
    </Panel>
    <Panel title="Reading" color="purple">
      18 days in a row, 214 pages this month.
    </Panel>
  </div>
  <div class="stage">
    {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
      <div class="row"><code>ENG-{40 + i}</code> A row behind the panel</div>
    {/each}
    <Panel
      element="aside"
      title="ENG-41 Opaque issue panel, no bleed-through from the list behind"
      onclose={() => {}}
      style="position: absolute; top: 12px; right: 12px; bottom: 12px; width: min(420px, calc(100% - 24px)); box-shadow: var(--mica-elevation-2);"
    >
      {#snippet actions()}
        <Button size="sm">Copy link</Button>
        <Menu label="Issue actions" {items} align="end">
          {#snippet trigger(props)}
            <Button {...props} size="sm" variant="ghost">More</Button>
          {/snippet}
        </Menu>
      {/snippet}
      <Select
        label="Status"
        showLabel
        bind:value={status}
        options={[
          { value: "todo", label: "Todo" },
          { value: "progress", label: "In progress" },
          { value: "done", label: "Done" },
        ]}
      />
    </Panel>
  </div>
</Section>

<style>
  .tints {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--mica-space-3);
    margin-bottom: var(--mica-space-4);
    color: var(--mica-text-2);
    font: var(--mica-type-small);
  }
  .stage {
    position: relative;
    height: 360px;
    overflow: hidden;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
  }
  .row {
    display: flex;
    gap: var(--mica-space-3);
    align-items: center;
    height: 38px;
    padding: 0 var(--mica-space-4);
    border-bottom: 1px solid var(--mica-line);
    color: var(--mica-text-2);
  }
  code {
    font: var(--mica-type-small);
    font-family: var(--mica-font-mono);
  }
</style>
