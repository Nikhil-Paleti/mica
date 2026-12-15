<script lang="ts">
  // A sheet of mica components with no app around them, for the README's
  // showcase pictures. Not part of the docs site. ./dev.sh readme opens the
  // menu before the shot, to show a floating layer.
  import {
    Badge,
    BarList,
    Button,
    Checkbox,
    Kbd,
    Menu,
    MonthGrid,
    ProgressBar,
    ProgressRing,
    RadioGroup,
    SegmentedControl,
    Select,
    Sparkbars,
    Stat,
    Switch,
    TagField,
    Tabs,
    TextField,
    appAccent,
    type BarItem,
    type DayLevel,
    type MenuItem,
    type Option,
    type TabItem,
  } from "../../src";

  const theme = new URLSearchParams(location.search).get("theme");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
  document.documentElement.style.cssText += appAccent("blue");

  let name = $state("Ada Lovelace");
  const plans: Option<string>[] = [
    { value: "starter", label: "Starter" },
    { value: "pro", label: "Pro" },
    { value: "studio", label: "Studio" },
  ];
  let plan = $state("pro");
  let tags = $state(["design", "tokens", "svelte"]);

  let notify = $state(true);
  let sync = $state(false);
  let agree = $state(true);
  let backup = $state(false);
  const sizes: Option<string>[] = [
    { value: "s", label: "Small" },
    { value: "m", label: "Medium" },
    { value: "l", label: "Large" },
  ];
  let size = $state("m");

  const actions: MenuItem[] = [
    { label: "Open", keys: "↵", onselect: () => {} },
    { label: "Copy link", keys: ["⌘", "L"], onselect: () => {} },
    { label: "Duplicate", keys: ["⌘", "D"], onselect: () => {} },
    { separator: true },
    { label: "Rename", keys: "R", onselect: () => {} },
    { separator: true },
    { label: "Delete", keys: ["⌘", "⌫"], danger: true, onselect: () => {} },
  ];

  const tabs: TabItem[] = [
    { value: "overview", label: "Overview" },
    { value: "activity", label: "Activity", count: 12 },
    { value: "files", label: "Files", count: 3 },
  ];
  let tab = $state("activity");
  let range = $state("week");

  const sources: BarItem[] = [
    { id: "direct", label: "Direct", value: 1840 },
    { id: "search", label: "Search", value: 1210, color: "teal" },
    { id: "social", label: "Social", value: 380, color: "purple" },
  ];

  // A fixed month, so the pictures come out the same on any day.
  const levels: DayLevel[] = [1, 0.75, 0, 1, 0.5, "rest", 0.25];
  function day(date: string): DayLevel {
    return levels[Number(date.slice(8)) % levels.length] ?? 0;
  }
</script>

<main class="sheet">
  <div class="column">
    <section class="tile">
      <div class="row">
        <Button variant="primary" shortcut="⌘↵">Save</Button>
        <Button>Cancel</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="danger">Delete</Button>
      </div>
      <TextField label="Name" bind:value={name} />
      <Select label="Plan" showLabel options={plans} bind:value={plan} />
      <TagField label="Tags" bind:values={tags} placeholder="Add a tag" />
    </section>
    <section class="tile">
      <Switch bind:checked={notify} description="A summary every morning.">
        Daily digest
      </Switch>
      <Switch bind:checked={sync}>Sync on cellular</Switch>
      <div class="row">
        <Checkbox bind:checked={agree}>Remember me</Checkbox>
        <Checkbox bind:checked={backup}>Back up</Checkbox>
      </div>
      <RadioGroup
        label="Size"
        options={sizes}
        bind:value={size}
        orientation="horizontal"
      />
    </section>
  </div>

  <div class="column">
    <section class="tile menu">
      <div class="row">
        <Menu label="Actions" items={actions}>
          {#snippet trigger(props)}
            <Button {...props}>Actions</Button>
          {/snippet}
        </Menu>
        <span class="hint">Press <Kbd keys={["⌘", "K"]} /> for commands</span>
      </div>
    </section>
    <section class="tile">
      <Tabs {tabs} bind:value={tab} label="Sections">
        {#snippet panel(value)}
          <p class="hint">
            {value === "activity"
              ? "12 changes since Monday."
              : "Nothing new here."}
          </p>
        {/snippet}
      </Tabs>
      <SegmentedControl
        label="Range"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        bind:value={range}
      />
      <div class="row">
        <Badge color="blue">New</Badge>
        <Badge color="green">Shipped</Badge>
        <Badge color="amber">Beta</Badge>
        <Badge color="red">Blocked</Badge>
        <Badge variant="outline">Draft</Badge>
      </div>
    </section>
  </div>

  <div class="column">
    <section class="tile">
      <div class="stat">
        <Stat
          label="Visitors"
          value="3,430"
          change="+12%"
          trend="up"
          good
          detail="This week"
        />
        <Sparkbars
          values={[1900, 2300, 2100, 2650, 2500, 2800, 3100, 3430]}
          label="Visitors, last 8 weeks"
          color="blue"
          height={32}
        />
      </div>
      <BarList label="Visitors by source" items={sources} />
    </section>
    <section class="tile">
      <div class="rings">
        <ProgressRing value={72} label="Upload" size={28} />
        <ProgressRing value={45} label="Sync" size={28} color="teal" />
        <ProgressRing value={100} label="Done" size={28} color="green" />
      </div>
      <ProgressBar value={62} label="Storage, 6.2 of 10 GB" />
    </section>
    <section class="tile">
      <MonthGrid
        label="Activity"
        {day}
        month="2026-12-01"
        today="2026-12-15"
        locale="en"
        color="green"
      />
    </section>
  </div>
</main>

<style>
  :global(html, body) {
    /* The README pictures keep only the sheet, on GitHub's page color. */
    background: transparent;
  }
  .sheet {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--mica-space-6);
    width: 1200px;
    padding: var(--mica-space-8);
  }
  .column {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-6);
  }
  .tile {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-5);
    padding: var(--mica-space-6);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
    box-shadow: var(--mica-shadow-card);
  }
  .menu {
    min-height: 330px;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-3);
  }
  .hint {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
  .stat {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--mica-space-4);
  }
  .rings {
    display: flex;
    gap: var(--mica-space-4);
  }
</style>
