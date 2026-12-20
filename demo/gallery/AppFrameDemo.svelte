<script lang="ts">
  import {
    Badge,
    Button,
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
    TextField,
    breakpoints,
    media,
    type ItemPriority,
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
  let page = $state("Today");
  let open = $state("Draft the launch post");
  // The task's detail starts open where it docks, not as a Sheet on a phone.
  let detail = $state(false);
  $effect(() => {
    detail = matchMedia(media("md")).matches;
  });
</script>

<Section
  title="App frame"
  note="Add .mica-frame to the element that holds the Sidebar and the pages: the sidebar sits on the frame and each page is a Panel inset on it. A SplitView set straight in the frame docks its SidePanel as a Panel of its own; apps dock from 1400 px, this demo from 900. Below the sm breakpoint the panels go edge to edge."
>
  <div class="mica-frame frame">
    <Sidebar label="App">
      <NavSection label="Places">
        {#each ["Today", "Upcoming", "Inbox"] as place (place)}
          <NavItem
            label={place}
            active={page === place}
            onclick={() => (page = place)}
          />
        {/each}
      </NavSection>
    </Sidebar>
    <SplitView dockFrom={breakpoints.md} width={300}>
      <Panel element="div" label={page} padded={false} class="page">
        <PageHeader title={page} description="Sunday, December 20" size="lg">
          {#snippet actions()}
            <Button size="sm">New task</Button>
          {/snippet}
        </PageHeader>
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
  /* On a phone an app shows its Sidebar as an overlay; this demo leaves it out. */
  @media (max-width: 639.98px) {
    .frame :global(.mica-sidebar) {
      display: none;
    }
  }
</style>
