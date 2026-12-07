<script lang="ts">
  import { Button, Popover, Switch, TextField } from "../../src";
  import Section from "./Section.svelte";

  let open = $state(false);
  let name = $state("Website redesign");
  let archived = $state(false);
</script>

<Section
  title="Popover"
  note="A small form next to its trigger. Escape or a click outside closes it."
>
  <div class="v3-row">
    <Popover label="Project settings" bind:open>
      {#snippet trigger(props)}
        <Button {...props}>Edit project</Button>
      {/snippet}
      {#snippet children({ close })}
        <div class="v3-stack">
          <TextField label="Name" bind:value={name} />
          <Switch bind:checked={archived}>Show archived issues</Switch>
          <div class="v3-row" style="justify-content: flex-end">
            <Button variant="ghost" onclick={close}>Cancel</Button>
            <Button variant="primary" onclick={close}>Save</Button>
          </div>
        </div>
      {/snippet}
    </Popover>
    <span class="v3-muted">{name}{archived ? ", showing archived" : ""}</span>
  </div>
</Section>
