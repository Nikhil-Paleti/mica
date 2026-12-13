<script lang="ts">
  import {
    Button,
    Menu,
    NavItem,
    NavSection,
    Sidebar,
    type MenuItem,
  } from "../../src";
  import Section from "./Section.svelte";

  let page = $state("Inbox");
  let made = $state("nothing yet");
  const create: MenuItem[] = [
    { label: "Issue", keys: "C", onselect: () => (made = "an issue") },
    {
      label: "Project",
      keys: [["N"], ["P"]],
      onselect: () => (made = "a project"),
    },
    {
      label: "Habit",
      keys: [["N"], ["H"]],
      onselect: () => (made = "a habit"),
    },
  ];
  const places = [
    { label: "Inbox", count: 3 },
    { label: "My issues", count: 0 },
    { label: "Today", count: 2 },
  ];
  const projects = ["Website redesign", "Beta launch", "Mobile app"];
</script>

<Section
  title="Sidebar, NavSection and NavItem"
  note="One global New menu at the top, as the interaction patterns say."
>
  <div class="frame">
    <Sidebar>
      {#snippet header()}
        <Menu label="Create" items={create}>
          {#snippet trigger(props)}
            <Button {...props} size="sm" class="new">New</Button>
          {/snippet}
        </Menu>
      {/snippet}
      <NavSection label="Places">
        {#each places as place (place.label)}
          <NavItem
            label={place.label}
            count={place.count}
            active={page === place.label}
            onclick={() => (page = place.label)}
          />
        {/each}
      </NavSection>
      <NavSection title="Projects">
        {#each projects as project, index (project)}
          <NavItem
            label={project}
            hint={index === 0 ? ["G", "1"] : undefined}
            active={page === project}
            onclick={() => (page = project)}
          />
        {/each}
      </NavSection>
      {#snippet footer()}
        <NavSection label="Account">
          <NavItem
            label="Settings"
            active={page === "Settings"}
            onclick={() => (page = "Settings")}
          />
        </NavSection>
      {/snippet}
    </Sidebar>
    <div class="content">
      <h3>{page}</h3>
      <p class="v3-muted">Last created: {made}</p>
    </div>
  </div>
</Section>

<style>
  .frame {
    display: flex;
    height: 380px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
  }
  .frame :global(.new) {
    width: 100%;
  }
  .content {
    flex: 1;
    padding: var(--mica-space-6);
  }
</style>
