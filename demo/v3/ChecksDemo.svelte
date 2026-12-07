<script lang="ts">
  import { Checkbox, Switch } from "../../src";
  import Section from "./Section.svelte";

  let milk = $state(true);
  let eggs = $state(false);
  let all = $state(false);
  let some = $state(true);
  let sync = $state(true);
  let digest = $state(false);
</script>

<Section title="Checkbox and Switch">
  <div class="v3-row" style="align-items: start; gap: var(--mica-space-10)">
    <div class="v3-stack">
      <Checkbox shape="round" bind:checked={milk}>Buy milk</Checkbox>
      <Checkbox shape="round" bind:checked={eggs}>Buy eggs</Checkbox>
      <Checkbox bind:checked={all} bind:indeterminate={some}>
        Select all
      </Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
    </div>
    <div class="v3-stack">
      <Switch bind:checked={sync}>Sync on cellular</Switch>
      <Switch bind:checked={digest} description="A summary at 8 AM.">
        Daily digest
      </Switch>
    </div>
  </div>
</Section>
