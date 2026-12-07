<script lang="ts">
  import { Switch } from "../../src";
  import Section from "./Section.svelte";

  let sync = $state(true);
  let digest = $state(false);
</script>

<Section title="Switch" note="Off, on, with description, small, disabled.">
  <div class="v3-stack">
    <Switch bind:checked={digest} description="A summary at 8 AM.">
      Daily digest
    </Switch>
    <Switch bind:checked={sync}>Sync on cellular</Switch>
    <Switch size="sm" checked>Small</Switch>
    <Switch disabled>Disabled</Switch>
    <Switch disabled checked>Disabled, on</Switch>
  </div>
</Section>
