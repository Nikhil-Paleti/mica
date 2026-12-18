<script lang="ts">
  import { Button } from "../../src";
  import Section from "./Section.svelte";

  let saving = $state(false);
  function save() {
    saving = true;
    setTimeout(() => (saving = false), 1200);
  }
</script>

<Section
  title="Button"
  note="Variants, sizes, an icon-only button, loading and disabled."
>
  <div class="v3-stack">
    <div class="v3-row">
      <Button
        variant="primary"
        shortcut={["⌘", "↵"]}
        loading={saving}
        onclick={save}
      >
        Save
      </Button>
      <Button>Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Delete</Button>
      <Button variant="ghost" label="Settings">
        {#snippet icon()}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          >
            <circle cx="12" cy="12" r="3" /><path
              d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"
            />
          </svg>
        {/snippet}
      </Button>
    </div>
    <div class="v3-row">
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg" variant="primary">Large (touch)</Button>
    </div>
    <div class="v3-row">
      <Button variant="primary" loading>Loading</Button>
      <Button variant="primary" disabled>Disabled</Button>
      <Button disabled>Disabled</Button>
      <Button variant="ghost" disabled>Disabled</Button>
      <Button variant="danger" disabled>Disabled</Button>
    </div>
  </div>
</Section>
