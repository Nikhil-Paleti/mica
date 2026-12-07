<script lang="ts">
  import { Checkbox } from "../../src";
  import Section from "./Section.svelte";

  let milk = $state(true);
  let eggs = $state(false);
  let all = $state(false);
  let some = $state(true);
</script>

<Section
  title="Checkbox"
  note="Square and round; unchecked, checked, indeterminate, disabled; small."
>
  <div class="v3-row" style="align-items: start; gap: var(--mica-space-10)">
    <div class="v3-stack">
      <Checkbox bind:checked={eggs}>Unchecked</Checkbox>
      <Checkbox bind:checked={milk}>Checked</Checkbox>
      <Checkbox bind:checked={all} bind:indeterminate={some}>
        Indeterminate
      </Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
      <Checkbox disabled checked>Disabled, checked</Checkbox>
    </div>
    <div class="v3-stack">
      <Checkbox shape="round">Round</Checkbox>
      <Checkbox shape="round" checked>Round, checked</Checkbox>
      <Checkbox size="sm">Small</Checkbox>
      <Checkbox size="sm" checked>Small, checked</Checkbox>
      <Checkbox aria-label="No label" checked />
    </div>
  </div>
</Section>
