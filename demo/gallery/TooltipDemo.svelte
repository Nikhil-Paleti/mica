<script lang="ts">
  import { Button, Kbd, Tooltip } from "../../src";
  import Section from "./Section.svelte";

  let open = $state(true);
</script>

<Section
  title="Tooltip"
  note="Hover or focus a trigger. The first is pinned open so it shows here."
>
  <div class="v3-row" style="padding-top: 48px">
    <Tooltip content="Archive this issue" bind:open>
      {#snippet trigger(props)}
        <Button {...props} variant="secondary">Archive</Button>
      {/snippet}
    </Tooltip>
    <Tooltip side="bottom">
      {#snippet content()}New issue <Kbd keys="C" />{/snippet}
      {#snippet trigger(props)}
        <Button {...props}>New issue</Button>
      {/snippet}
    </Tooltip>
    <Tooltip content="Nothing to undo" disabled>
      {#snippet trigger(props)}
        <Button {...props} variant="ghost">Disabled tooltip</Button>
      {/snippet}
    </Tooltip>
  </div>
</Section>
