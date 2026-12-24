<script lang="ts">
  import {
    Badge,
    Button,
    Icon,
    ListGroup,
    ListRow,
    NavItem,
    NavSection,
    PageHeader,
    Panel,
    SidePanel,
    Sidebar,
    SplitView,
    StatusIcon,
    TabBar,
    TextField,
    breakpoints,
    type ItemPriority,
    type IconName,
    type ItemStatus,
  } from "../../src";
  import Section from "./Section.svelte";

  type Task = {
    title: string;
    status: ItemStatus;
    priority: ItemPriority;
    when: string;
    label: string;
    color: string;
  };
  const groups: { title: string; tasks: Task[] }[] = [
    {
      title: "Overdue",
      tasks: [
        {
          title: "Renew the domain",
          status: "todo",
          priority: 1,
          when: "Thu, Dec 17",
          label: "Admin",
          color: "gray",
        },
        {
          title: "Send the invoice",
          status: "todo",
          priority: 2,
          when: "Fri, Dec 18 · 5:00 PM",
          label: "Work",
          color: "blue",
        },
      ],
    },
    {
      title: "Today",
      tasks: [
        {
          title: "Draft the launch post",
          status: "in_progress",
          priority: 2,
          when: "2:00 PM",
          label: "Work",
          color: "blue",
        },
        {
          title: "Read a paper",
          status: "todo",
          priority: 3,
          when: "Today",
          label: "Learning",
          color: "teal",
        },
        {
          title: "Evening run",
          status: "todo",
          priority: 0,
          when: "6:30 PM",
          label: "Health",
          color: "green",
        },
      ],
    },
  ];
  const places = ["Today", "Upcoming", "Inbox"];
  const icons: Record<string, IconName> = {
    Today: "today",
    Upcoming: "calendar-week",
    Inbox: "inbox",
  };
  let page = $state("Today");
  let collapsed = $state(false);
  // The demo is a box on the page, narrower than the window, so it takes its
  // layout from its own width where an app goes by the screen's: under 640 px the places move to a TabBar.
  let frameWidth = $state(0);
  const phone = $derived(frameWidth > 0 && frameWidth < breakpoints.sm);
  let open = $state("Draft the launch post");
  // The task's detail starts open only where it docks beside the page, not
  // as a Sheet over it.
  let docked = $state(false);
  let detail = $state(false);
  $effect(() => {
    detail = docked;
  });
</script>

<Section
  title="App frame"
  note="Add .mica-frame to the element that holds the Sidebar and the pages: the sidebar sits on the frame and each page is a Panel inset on it. A SplitView set straight in the frame docks its SidePanel as a Panel of its own; apps dock from 1400 px, this demo from 900, and only where the panel and the page both fit. Below the sm breakpoint the panels go edge to edge, and a TabBar set in the frame sits under them in place of the Sidebar."
>
  <div class="mica-frame frame" bind:clientWidth={frameWidth}>
    {#if !phone}
      <Sidebar label="App" bind:collapsed>
        <NavSection label="Places">
          {#each places as place (place)}
            <NavItem
              label={place}
              active={page === place}
              onclick={() => (page = place)}
            >
              {#snippet icon(active)}
                <Icon name={icons[place]!} size="xl" filled={active} />
              {/snippet}
            </NavItem>
          {/each}
        </NavSection>
      </Sidebar>
    {/if}
    <SplitView dockFrom={breakpoints.md} width={300} bind:docked>
      <Panel element="div" label={page} padded={false} class="page">
        <PageHeader title={page} description="Sunday, December 20" size="lg">
          {#snippet actions()}
            <Button size="sm">New task</Button>
          {/snippet}
        </PageHeader>
        <div class="lists">
          {#each groups as group (group.title)}
            <ListGroup title={group.title} count={group.tasks.length}>
              {#each group.tasks as task (task.title)}
                <ListRow
                  current={open === task.title}
                  onclick={() => {
                    open = task.title;
                    detail = true;
                  }}
                >
                  {#snippet leading()}
                    <StatusIcon status={task.status} priority={task.priority} />
                  {/snippet}
                  {task.title}
                  {#snippet description()}
                    {task.when}
                    <Badge size="sm" color={task.color}>{task.label}</Badge>
                  {/snippet}
                </ListRow>
              {/each}
            </ListGroup>
          {/each}
        </div>
      </Panel>
      {#snippet panel()}
        {#if detail}
          <SidePanel
            open
            title={open}
            focusOnOpen={false}
            onclose={() => (detail = false)}
          >
            <TextField label="Title" value={open} />
          </SidePanel>
        {/if}
      {/snippet}
    </SplitView>
    {#if phone}
      <TabBar
        tabs={places.map((place) => ({ value: place, label: place }))}
        bind:value={page}
        label="Places"
      >
        {#snippet icon(tab, selected)}
          <Icon name={icons[tab.value]!} size="xl" filled={selected} />
        {/snippet}
      </TabBar>
    {/if}
  </div>
</Section>

<style>
  /* In a real app the frame fills the screen; here it is a fixed box. */
  .frame {
    height: 520px;
    overflow: hidden;
    border-radius: var(--mica-radius-lg);
  }
  .frame :global(.page) {
    flex: 1;
  }
  .lists {
    padding: 0 var(--mica-space-4);
  }
  /* The page scrolls in its body: padded so the last row clears the fade
     above the TabBar on a phone. */
  .frame :global(.page .mica-panel-body) {
    padding-bottom: var(--mica-frame-fade);
  }
</style>
