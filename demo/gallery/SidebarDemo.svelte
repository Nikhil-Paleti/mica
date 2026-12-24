<script lang="ts">
  import {
    Button,
    DragHandle,
    Icon,
    ListDrag,
    Menu,
    NavItem,
    NavSection,
    Sidebar,
    type IconName,
    type ListMove,
    type MenuItem,
  } from "../../src";
  import Section from "./Section.svelte";

  let page = $state("Inbox");
  let collapsed = $state(false);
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
  const places: { label: string; count: number; icon: IconName }[] = [
    { label: "Inbox", count: 3, icon: "inbox" },
    { label: "My issues", count: 0, icon: "user" },
    { label: "Today", count: 2, icon: "today" },
  ];
  // A nested group folds with its arrow; the app keeps whether it is open.
  const areas = $state<
    { label: string; projects: string[]; paused?: boolean }[]
  >([
    { label: "Product", projects: ["Website redesign", "Beta launch"] },
    { label: "Mobile app", projects: [] },
    { label: "Conference talk", projects: [], paused: true },
  ]);
  let open = $state<Record<string, boolean>>({ Product: true });

  /** A project dropped on another area goes there. */
  function move({ id, from, to }: ListMove) {
    const area = (label?: string) => areas.find((a) => a.label === label)!;
    area(from).projects = area(from).projects.filter((p) => p !== id);
    area(to).projects.push(id);
    open[to!] = true;
  }
</script>

<Section
  title="Sidebar, NavSection and NavItem"
  note="Material 3's expanded navigation rail, 240px wide (set --mica-sidebar-width to 360px for the full navigation drawer). Its menu button collapses it to icons, 80px wide (bind:collapsed); Projects, a secondary section, waits for the wide sidebar. One global New menu at the top, as the interaction patterns say. The current page's icon is filled. The Projects caption opens a page of its own. Captions are as high as the items, as in Material; set --mica-nav-caption-height for a tighter sidebar. Product holds nested items: its arrow folds them, and its name still opens its page. Drag a nested project onto another item to move it there (hold it first on touch), or use its handle from the keyboard: Space picks it up, the arrows choose where, Space drops it. Conference talk is paused, so it is muted."
>
  <div class="frame">
    <Sidebar bind:collapsed>
      {#snippet brand()}<span class="brand">Acme</span>{/snippet}
      {#snippet header(collapsed)}
        <Menu label="Create" items={create}>
          {#snippet trigger(props)}
            {#if collapsed}
              <Button {...props} label="New">
                {#snippet icon()}<Icon name="plus" />{/snippet}
              </Button>
            {:else}
              <Button {...props} class="new">New</Button>
            {/if}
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
          >
            {#snippet icon(active)}
              <Icon name={place.icon} size="xl" filled={active} />
            {/snippet}
          </NavItem>
        {/each}
      </NavSection>
      <ListDrag reorder={false} onmove={move}>
        <NavSection
          title="Projects"
          secondary
          active={page === "Projects"}
          onclick={() => (page = "Projects")}
        >
          {#each areas as area, index (area.label)}
            {#if area.projects.length}
              <NavItem
                label={area.label}
                key={area.label}
                hint={index === 0 ? ["G", "1"] : undefined}
                active={page === area.label}
                onclick={() => (page = area.label)}
                open={open[area.label]}
                ontoggle={(next) => (open[area.label] = next)}
              >
                {#each area.projects as project (project)}
                  <NavItem
                    label={project}
                    dragId={project}
                    active={page === project}
                    onclick={() => (page = project)}
                  >
                    {#snippet handle()}
                      <DragHandle reveal label="Move {project}" />
                    {/snippet}
                  </NavItem>
                {/each}
              </NavItem>
            {:else}
              <NavItem
                label={area.label}
                key={area.label}
                muted={area.paused}
                active={page === area.label}
                onclick={() => (page = area.label)}
              />
            {/if}
          {/each}
        </NavSection>
      </ListDrag>
      {#snippet footer()}
        <NavSection label="Account">
          <NavItem
            label="Settings"
            active={page === "Settings"}
            onclick={() => (page = "Settings")}
          >
            {#snippet icon(active)}
              <Icon name="settings" size="xl" filled={active} />
            {/snippet}
          </NavItem>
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
    height: 500px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
  }
  .frame :global(.new) {
    width: 100%;
  }
  .brand {
    font: var(--mica-type-title-medium);
  }
  .content {
    flex: 1;
    padding: var(--mica-space-6);
  }
  /* On a phone the sidebar has the box to itself, as in an app. */
  @media (max-width: 639.98px) {
    .frame {
      --mica-sidebar-width: 100%;
      --mica-sidebar-line: transparent;
    }
    .content {
      display: none;
    }
  }
</style>
