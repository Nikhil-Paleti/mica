<script lang="ts">
  import { Button, EmptyState } from "../../src";
  import Section from "./Section.svelte";
</script>

<Section title="EmptyState">
  <div class="v3-stack">
    <EmptyState
      title="No projects yet"
      description="Projects group issues toward one goal, like a launch or a move."
    >
      {#snippet icon()}
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path d="M3 6.5 10 3l7 3.5L10 10z" /><path
            d="m3 10 7 3.5 7-3.5M3 13.5 10 17l7-3.5"
          />
        </svg>
      {/snippet}
      {#snippet action()}
        <Button variant="primary">New project</Button>
      {/snippet}
    </EmptyState>
    <EmptyState title="Nothing left for today" variant="inline" />
  </div>
</Section>
