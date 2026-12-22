<script lang="ts">
  import {
    ListRow,
    SidePanel,
    SplitView,
    StatusIcon,
    TextField,
    breakpoints,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  const tasks: { id: string; title: string; status: ItemStatus }[] = [
    { id: "ENG-41", title: "Opaque task panel", status: "in_progress" },
    { id: "ENG-42", title: "Glass dropdowns", status: "in_progress" },
    { id: "ENG-45", title: "Interaction patterns page", status: "todo" },
    { id: "ENG-46", title: "Board keyboard moves", status: "todo" },
  ];
  // One starts open only where its panel docks beside the list, not as a
  // Sheet over the page.
  let docked = $state(false);
  let openId = $state<string>();
  $effect(() => {
    openId = docked ? "ENG-41" : undefined;
  });
  let width = $state(320);
  const open = $derived(tasks.find((task) => task.id === openId));
</script>

<Section
  title="SplitView and SidePanel"
  note="On wide screens an open SidePanel sits beside the content and can be dragged wider or narrower (or use the arrow keys on the line between them). Below dockFrom it opens as a Sheet, as before. Apps leave dockFrom at 1400 (breakpoints.xl); this demo docks from 900 so it fits the gallery."
>
  <div class="frame">
    <SplitView bind:width minWidth={240} dockFrom={breakpoints.md} bind:docked>
      <ul class="rows">
        {#each tasks as task (task.id)}
          <ListRow
            current={task.id === openId}
            onclick={() => (openId = task.id)}
          >
            {#snippet leading()}<StatusIcon status={task.status} />{/snippet}
            {task.title}
            {#snippet end()}<span class="mono">{task.id}</span>{/snippet}
          </ListRow>
        {/each}
      </ul>
      {#snippet panel()}
        {#if open}
          <SidePanel
            open
            title="{open.id} {open.title}"
            focusOnOpen={false}
            onclose={() => (openId = undefined)}
          >
            <TextField label="Title" value={open.title} />
          </SidePanel>
        {/if}
      {/snippet}
    </SplitView>
  </div>
</Section>

<style>
  .frame {
    display: flex;
    height: 280px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
  .rows {
    flex: 1;
    margin: 0;
    padding: var(--mica-space-4);
    list-style: none;
    overflow: auto;
  }
  .mono {
    font-family: var(--mica-font-mono);
  }
</style>
