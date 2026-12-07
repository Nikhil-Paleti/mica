<script lang="ts">
  import { ToggleButton } from "../../src";
  import Section from "./Section.svelte";

  let done = $state(false);
  let starred = $state(true);
</script>

<Section title="ToggleButton">
  <div class="v3-row">
    <ToggleButton bind:pressed={done}>Completed</ToggleButton>
    <ToggleButton label="Starred" bind:pressed={starred}>
      {#snippet icon()}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
          />
        </svg>
      {/snippet}
    </ToggleButton>
    <span class="v3-muted">completed {done ? "shown" : "hidden"}</span>
  </div>
</Section>
