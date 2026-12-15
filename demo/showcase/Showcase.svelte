<script lang="ts">
  // One app screen built only from mica components, for the README's
  // showcase pictures. Not part of the docs site. ./dev.sh readme opens the
  // Switcher's menu before the shot, to show a floating layer.
  import {
    Badge,
    Button,
    CapacityMeter,
    Icon,
    ListGroup,
    ListRow,
    NavItem,
    NavSection,
    PageHeader,
    PriorityIcon,
    SegmentedControl,
    Sidebar,
    Sparkbars,
    Stat,
    StatusIcon,
    Switcher,
    appAccent,
    formatDuration,
    type ItemPriority,
    type ItemStatus,
    type SwitcherItem,
  } from "../../src";

  const theme = new URLSearchParams(location.search).get("theme");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
  document.documentElement.style.cssText += appAccent("blue");

  const spaces: SwitcherItem[] = [
    { value: "studio", label: "Studio", hint: "STU", color: "blue" },
    { value: "home", label: "Home", hint: "HOM", color: "green" },
    { value: "club", label: "Book club", hint: "BKC", color: "amber" },
  ];
  const actions = [
    { label: "New space", icon: "plus", onselect: () => {} },
    { label: "Manage spaces", icon: "settings", onselect: () => {} },
  ];
  let space = $state("studio");
  let view = $state("list");

  interface Issue {
    id: string;
    title: string;
    status: ItemStatus;
    priority: ItemPriority;
    label?: { name: string; color: string };
    due?: string;
  }
  const issues: Issue[] = [
    {
      id: "STU-41",
      title: "Glass menus on floating layers",
      status: "in_progress",
      priority: 1,
      label: { name: "Design", color: "purple" },
      due: "Dec 18",
    },
    {
      id: "STU-42",
      title: "Keyboard moves on the board",
      status: "in_review",
      priority: 2,
      label: { name: "Feature", color: "blue" },
      due: "Dec 19",
    },
    {
      id: "STU-45",
      title: "Write the interaction patterns page",
      status: "todo",
      priority: 3,
      label: { name: "Docs", color: "teal" },
    },
    {
      id: "STU-46",
      title: "Empty states for new spaces",
      status: "todo",
      priority: 2,
      due: "Jan 6",
    },
    {
      id: "STU-47",
      title: "Contrast check for faint text",
      status: "todo",
      priority: 4,
      label: { name: "Bug", color: "red" },
    },
  ];
  const groups: { status: ItemStatus; title: string }[] = [
    { status: "in_progress", title: "In progress" },
    { status: "todo", title: "Todo" },
  ];
  const inGroup = (status: ItemStatus) =>
    issues.filter((issue) =>
      status === "in_progress"
        ? issue.status === "in_progress" || issue.status === "in_review"
        : issue.status === status,
    );
</script>

<main class="stage">
  <div class="window">
    <Sidebar>
      {#snippet header()}
        <Switcher
          items={spaces}
          bind:value={space}
          label="Switch space"
          heading="Spaces"
          {actions}
        />
      {/snippet}
      <NavSection label="Places">
        <NavItem label="Inbox" count={3} onclick={() => {}}>
          {#snippet icon()}<Icon name="inbox" />{/snippet}
        </NavItem>
        <NavItem label="My issues" onclick={() => {}}>
          {#snippet icon()}<Icon name="user" />{/snippet}
        </NavItem>
        <NavItem label="Today" count={2} onclick={() => {}}>
          {#snippet icon()}<Icon name="today" />{/snippet}
        </NavItem>
      </NavSection>
      <NavSection title="Projects">
        <NavItem label="Design system" active onclick={() => {}}>
          {#snippet icon()}<Icon name="layers" />{/snippet}
        </NavItem>
        <NavItem label="Docs site" onclick={() => {}}>
          {#snippet icon()}<Icon name="note" />{/snippet}
        </NavItem>
        <NavItem label="Mobile app" onclick={() => {}}>
          {#snippet icon()}<Icon name="projects" />{/snippet}
        </NavItem>
      </NavSection>
      {#snippet footer()}
        <div class="meter">
          <CapacityMeter
            size="sm"
            label="This week"
            value={1210}
            planned={2050}
            limit={2400}
            format={formatDuration}
          />
        </div>
      {/snippet}
    </Sidebar>
    <section class="main">
      <PageHeader
        title="Design system"
        breadcrumb={[
          { label: "Studio", href: "#top" },
          { label: "Projects", href: "#top" },
        ]}
        description="Due Jan 15 · 12 of 31 issues done"
      >
        {#snippet actions()}
          <SegmentedControl
            label="View"
            size="sm"
            options={[
              { value: "list", label: "List" },
              { value: "board", label: "Board" },
            ]}
            bind:value={view}
          />
          <Button size="sm" variant="primary" shortcut="C">New issue</Button>
        {/snippet}
      </PageHeader>
      <div class="body">
        <div class="list">
          {#each groups as group (group.status)}
            {@const rows = inGroup(group.status)}
            <ListGroup title={group.title} count={rows.length}>
              {#snippet icon()}<StatusIcon
                  status={group.status}
                  label=""
                />{/snippet}
              {#each rows as issue (issue.id)}
                <ListRow current={issue.id === "STU-41"} onclick={() => {}}>
                  {#snippet leading()}
                    <PriorityIcon priority={issue.priority} />
                    <StatusIcon status={issue.status} />
                  {/snippet}
                  {issue.title}
                  {#snippet description()}{issue.id}{/snippet}
                  {#snippet end()}
                    {#if issue.label}
                      <Badge color={issue.label.color}>
                        {issue.label.name}
                      </Badge>
                    {/if}
                    {#if issue.due}
                      <span class="due">{issue.due}</span>
                    {/if}
                  {/snippet}
                </ListRow>
              {/each}
            </ListGroup>
          {/each}
        </div>
        <aside class="side">
          <div class="stat">
            <Stat
              label="Done this week"
              value="9"
              unit="issues"
              change="+3"
              trend="up"
              good
            />
            <Sparkbars
              values={[3, 5, 4, 6, 5, 7, 6, 9]}
              label="Issues done, last 8 weeks"
              color="blue"
            />
          </div>
          <CapacityMeter
            label="Studio this week"
            value={1210}
            planned={2050}
            limit={2400}
            format={formatDuration}
          />
          <CapacityMeter
            label="Home this week"
            value={330}
            limit={840}
            color="teal"
            format={formatDuration}
          />
        </aside>
      </div>
    </section>
  </div>
</main>

<style>
  .stage {
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: var(--mica-space-8);
  }
  /* The README pictures keep only the window and its shadow, so it sits on
     GitHub's own page color. */
  :global(html, body) {
    background: transparent;
  }
  .window {
    display: flex;
    width: 100%;
    max-width: 1200px;
    height: 500px;
    overflow: hidden;
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
    box-shadow: var(--mica-shadow-popover);
  }
  .main {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  .body {
    display: flex;
    flex: 1;
    min-height: 0;
  }
  .list {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }
  .side {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--mica-space-6);
    width: 280px;
    padding: var(--mica-space-6);
    border-left: var(--mica-line-width) solid var(--mica-line);
  }
  .stat {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--mica-space-4);
  }
  .meter {
    padding: var(--mica-space-2);
  }
  .due {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
</style>
