<script lang="ts">
  import {
    NavItem,
    NavSection,
    Sidebar,
    Switcher,
    type SwitcherAction,
    type SwitcherItem,
    type SwitcherSeparator,
  } from "../../src";
  import Section from "./Section.svelte";

  const items: (SwitcherItem | SwitcherSeparator)[] = [
    { value: "all", label: "All workspaces", icon: "layers" },
    { separator: true },
    { value: "home", label: "Home", hint: "HOM", color: "green" },
    { value: "studio", label: "Studio", hint: "STU", color: "purple" },
    { value: "club", label: "Book club", hint: "BKC", color: "amber" },
  ];
  let workspace = $state("home");
  let last = $state("nothing yet");
  const actions: SwitcherAction[] = [
    {
      label: "New workspace",
      icon: "plus",
      onselect: () => (last = "New workspace"),
    },
    {
      label: "Manage workspaces",
      icon: "settings",
      onselect: () => (last = "Manage workspaces"),
    },
  ];
  const name = $derived(
    items.find((item) => "value" in item && item.value === workspace),
  );
</script>

<Section
  title="Switcher"
  note="Picks the workspace, account or team the rest of the app shows, from the top of a Sidebar. The current item shows its tile and name; the menu lists every item as a radio with a muted hint, then actions below a line. With no items it says None yet and holds only the actions."
>
  <div class="frame">
    <Sidebar>
      {#snippet header()}
        <Switcher
          {items}
          bind:value={workspace}
          label="Switch workspace"
          heading="Workspaces"
          {actions}
        />
      {/snippet}
      <NavSection label="Places">
        <NavItem label="Inbox" active onclick={() => {}} />
        <NavItem label="Today" onclick={() => {}} />
      </NavSection>
    </Sidebar>
    <div class="content">
      <p class="v3-muted">
        Showing {name && "label" in name ? name.label : "nothing"}
      </p>
      <p class="v3-muted">Last action: {last}</p>
    </div>
  </div>
</Section>

<Section
  title="Switcher: in a header"
  note="variant title: as wide as its text, in heading type, for an app header where the sidebar is hidden, as on a phone."
>
  <div class="header">
    <Switcher
      {items}
      bind:value={workspace}
      label="Switch workspace"
      heading="Workspaces"
      {actions}
      variant="title"
    />
  </div>
</Section>

<style>
  .header {
    display: flex;
    align-items: center;
    height: var(--mica-header-height);
    padding: 0 var(--mica-space-2);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
  }
  .frame {
    display: flex;
    height: 320px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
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
