<script lang="ts">
  import {
    Button,
    Dialog,
    Menu,
    Panel,
    Select,
    TextField,
    type MenuItem,
    type SelectOption,
  } from "../src";
  import StatusRing from "./StatusRing.svelte";
  import KbdDemo from "./v3/KbdDemo.svelte";
  import BadgeDemo from "./v3/BadgeDemo.svelte";
  import ProgressDemo from "./v3/ProgressDemo.svelte";
  import ChecksDemo from "./v3/ChecksDemo.svelte";
  import ToggleDemo from "./v3/ToggleDemo.svelte";
  import SegmentedDemo from "./v3/SegmentedDemo.svelte";
  import StatusDemo from "./v3/StatusDemo.svelte";
  import EmptyDemo from "./v3/EmptyDemo.svelte";
  import HeaderDemo from "./v3/HeaderDemo.svelte";
  import SidebarDemo from "./v3/SidebarDemo.svelte";
  import TabBarDemo from "./v3/TabBarDemo.svelte";
  import ListDemo from "./v3/ListDemo.svelte";
  import BoardDemo from "./v3/BoardDemo.svelte";
  import ToastDemo from "./v3/ToastDemo.svelte";
  import QuickAddDemo from "./v3/QuickAddDemo.svelte";
  import ComboboxDemo from "./v3/ComboboxDemo.svelte";
  import PaletteDemo from "./v3/PaletteDemo.svelte";
  import DateDemo from "./v3/DateDemo.svelte";
  import ProseDemo from "./v3/ProseDemo.svelte";
  import YearDemo from "./v3/YearDemo.svelte";
  import TimerDemo from "./v3/TimerDemo.svelte";
  import ProgressCountDemo from "./v3/ProgressCountDemo.svelte";
  import ParentLineDemo from "./v3/ParentLineDemo.svelte";
  import TreeDemo from "./v3/TreeDemo.svelte";
  import DisclosureDemo from "./v3/DisclosureDemo.svelte";
  import FieldDemo from "./v4/FieldDemo.svelte";
  import MenuDemo from "./v4/MenuDemo.svelte";
  import SheetDemo from "./v4/SheetDemo.svelte";
  import IconDemo from "./v4/IconDemo.svelte";
  import HighlightDemo from "./v4/HighlightDemo.svelte";
  import DotDemo from "./v4/DotDemo.svelte";

  type Theme = "system" | "light" | "dark";
  let theme: Theme = $state("system");
  $effect(() => {
    const root = document.documentElement;
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;
  });

  const labelHues = [
    "gray",
    "red",
    "orange",
    "amber",
    "green",
    "teal",
    "blue",
    "purple",
    "pink",
  ];

  const themes: SelectOption<Theme>[] = [
    { value: "system", label: "System" },
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
  ];

  const statuses: SelectOption<string>[] = [
    { value: "backlog", label: "Backlog", hint: "1" },
    { value: "todo", label: "Todo", hint: "2" },
    { value: "progress", label: "In progress", hint: "3" },
    { value: "review", label: "In review", hint: "4" },
    { value: "done", label: "Done", hint: "5" },
    { value: "canceled", label: "Canceled", disabled: true },
  ];
  const priorities: SelectOption<number>[] = [
    { value: 0, label: "No priority", hint: "0" },
    { value: 1, label: "Urgent", hint: "1" },
    { value: 2, label: "High", hint: "2" },
    { value: 3, label: "Medium", hint: "3" },
    { value: 4, label: "Low", hint: "4" },
  ];
  const projects: SelectOption<string>[] = [
    "slate v1",
    "mica",
    "tessera",
    "Home server",
    "Website",
    "Garage",
    "Travel video",
    "Split keyboard",
  ].map((name) => ({ value: name, label: name }));

  let status = $state("progress");
  let priority = $state(2);
  let project: string | undefined = $state();
  let last = $state("Nothing yet");
  let saving = $state(false);
  let title = $state("");
  let notes = $state("");
  let query = $state("");
  let editing = $state(false);
  let confirming = $state(false);
  let draft = $state("Opaque issue panel");
  function save() {
    saving = true;
    setTimeout(() => {
      saving = false;
      last = "Saved";
    }, 1200);
  }

  const items: MenuItem[] = [
    { label: "Open", shortcut: "↵", onselect: () => (last = "Open") },
    {
      label: "Copy link",
      shortcut: "⌘L",
      onselect: () => (last = "Copy link"),
    },
    {
      label: "Duplicate",
      shortcut: "⌘D",
      onselect: () => (last = "Duplicate"),
    },
    { label: "Archive", disabled: true, onselect: () => {} },
    { separator: true },
    {
      label: "Move to project",
      shortcut: "⇧M",
      onselect: () => (last = "Move"),
    },
    { separator: true },
    {
      label: "Delete",
      shortcut: "⌘⌫",
      danger: true,
      onselect: () => (last = "Delete"),
    },
  ];

  const swatches = [
    "bg",
    "bg-subtle",
    "line",
    "line-strong",
    "text-3",
    "text-2",
    "text",
    "accent",
    "danger-solid",
    "ok",
    "warn",
  ];
  const grays = Array.from({ length: 12 }, (_, i) => i + 1);

  let narrow = $state(false);
</script>

<main id="top">
  <header class="top">
    <div>
      <h1>mica</h1>
      <p>Shared tokens and components for slate, tessera and the site.</p>
    </div>
    <label class="field">
      Theme
      <Select label="Theme" options={themes} bind:value={theme} size="sm" />
    </label>
  </header>

  <section>
    <h2>Colors</h2>
    <div class="swatches">
      {#each swatches as name (name)}
        <div class="swatch">
          <span style="background: var(--mica-{name})"></span>
          <code>{name}</code>
        </div>
      {/each}
    </div>
    <div class="scale">
      {#each grays as step (step)}
        <span style="background: var(--mica-gray-{step})" title="gray-{step}"
        ></span>
      {/each}
    </div>
  </section>

  <section>
    <h2>Labels</h2>
    <div class="labels">
      {#each labelHues as hue (hue)}
        <span class="label" style="background: var(--mica-label-{hue}-soft)">
          <i style="background: var(--mica-label-{hue})"></i>{hue}
        </span>
      {/each}
    </div>
  </section>

  <section>
    <h2>Type</h2>
    <div class="card type">
      <p class="display">Display</p>
      <h1>Heading 1</h1>
      <h2>Heading 2</h2>
      <h3>Heading 3</h3>
      <h4>Heading 4</h4>
      <p class="body-lg">
        Body large, for reading. Geist at 15px with relaxed line height.
      </p>
      <p>
        Body, the default for app text. Press <kbd>⌘</kbd> <kbd>K</kbd> to open
        search, or see <a href="#top">the guidelines</a>. Inline
        <code>--mica-type-body</code> sits in the line.
      </p>
      <small>Small text for metadata and captions.</small>
      <pre><code
          >font: var(--mica-type-code);
const ids = ["WRK-41", "WRK-42"];</code
        ></pre>
    </div>
  </section>

  <section>
    <h2>Select</h2>
    <div class="card row">
      <label class="field">
        Status
        <Select label="Status" options={statuses} bind:value={status}>
          {#snippet icon(option)}<StatusRing status={option.value} />{/snippet}
        </Select>
      </label>
      <label class="field">
        Priority
        <Select label="Priority" options={priorities} bind:value={priority} />
      </label>
      <label class="field">
        Project (searchable)
        <Select
          label="Project"
          options={projects}
          bind:value={project}
          placeholder="No project"
          searchable
          searchPlaceholder="Move to project…"
        />
      </label>
      <label class="field">
        Small
        <Select label="Status" options={statuses} value="todo" size="sm" />
      </label>
      <label class="field">
        Large (touch)
        <Select label="Status" options={statuses} value="done" size="lg" />
      </label>
      <label class="field">
        Disabled
        <Select label="Status" options={statuses} value="todo" disabled />
      </label>
    </div>
  </section>

  <section>
    <h2>Menu</h2>
    <div class="card row">
      <Menu label="Issue actions" {items}>
        {#snippet trigger(props)}
          <button {...props} class="button">Actions</button>
        {/snippet}
      </Menu>
      <Menu label="More" {items} align="end">
        {#snippet trigger(props)}
          <button {...props} class="icon-button" aria-label="More">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="5" cy="12" r="1.8" /><circle
                cx="12"
                cy="12"
                r="1.8"
              /><circle cx="19" cy="12" r="1.8" />
            </svg>
          </button>
        {/snippet}
      </Menu>
      <span class="muted">Last action: {last}</span>
    </div>
  </section>

  <section>
    <h2>Button</h2>
    <div class="card row">
      <Button variant="primary" loading={saving} onclick={save} shortcut="⌘↵">
        Save
      </Button>
      <Button onclick={() => (last = "Cancel")}>Cancel</Button>
      <Button variant="ghost" onclick={() => (last = "Ghost")}>Ghost</Button>
      <Button variant="danger" onclick={() => (last = "Delete")}>Delete</Button>
      <Button disabled>Disabled</Button>
      <Button
        variant="ghost"
        label="Settings"
        onclick={() => (last = "Settings")}
      >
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
    <div class="card row">
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg" variant="primary">Touch</Button>
      <span class="muted">Last action: {last}</span>
    </div>
  </section>

  <section>
    <h2>Text field</h2>
    <div class="card fields">
      <TextField
        label="Title"
        placeholder="Issue title"
        bind:value={title}
        required
        error={title.trim() ? undefined : "Add a title"}
      />
      <TextField
        label="Search"
        hideLabel
        type="search"
        placeholder="Search issues"
        bind:value={query}
      >
        {#snippet icon()}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          >
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
        {/snippet}
        {#snippet end()}<kbd>/</kbd>{/snippet}
      </TextField>
      <TextField
        label="Estimate"
        type="number"
        size="sm"
        value="3"
        description="In points"
      >
        {#snippet end()}pts{/snippet}
      </TextField>
      <TextField label="Disabled" value="Read only here" disabled />
      <TextField
        label="Notes"
        multiline
        bind:value={notes}
        placeholder="Anything else"
        description="Markdown works"
      />
    </div>
  </section>

  <section>
    <h2>Dialog</h2>
    <div class="card row">
      <Button onclick={() => (editing = true)}>Edit issue</Button>
      <Button variant="danger" onclick={() => (confirming = true)}>
        Delete issue
      </Button>
      <span class="muted">Last action: {last}</span>
    </div>
    <Dialog bind:open={editing} title="Edit WRK-41">
      <div class="fields">
        <TextField label="Title" bind:value={draft} autofocus />
        <label class="field">
          Status
          <Select label="Status" options={statuses} bind:value={status} />
        </label>
      </div>
      {#snippet footer()}
        <Button onclick={() => (editing = false)}>Cancel</Button>
        <Button
          variant="primary"
          shortcut="⌘↵"
          onclick={() => {
            editing = false;
            last = `Saved "${draft}"`;
          }}
        >
          Save
        </Button>
      {/snippet}
    </Dialog>
    <Dialog
      bind:open={confirming}
      alert
      size="sm"
      title="Delete WRK-41?"
      description="It moves to the trash for 30 days."
    >
      {#snippet footer()}
        <Button onclick={() => (confirming = false)}>Cancel</Button>
        <Button
          variant="danger"
          onclick={() => {
            confirming = false;
            last = "Deleted WRK-41";
          }}
        >
          Delete
        </Button>
      {/snippet}
    </Dialog>
  </section>

  <section>
    <h2>Panel</h2>
    <label class="check">
      <input type="checkbox" bind:checked={narrow} /> Narrow (header wraps)
    </label>
    <div class="stage">
      <div class="behind">
        {#each Array.from({ length: 8 }, (_, i) => i) as i (i)}
          <div class="list-row">
            <code>WRK-{40 + i}</code> A row behind the panel
          </div>
        {/each}
      </div>
      <Panel
        element="aside"
        title="WRK-41 Opaque issue panel, no bleed-through from the list behind"
        onclose={() => (last = "Closed panel")}
        style="position: absolute; top: 16px; right: 16px; bottom: 16px; width: {narrow
          ? 300
          : 520}px;"
      >
        {#snippet actions()}
          <button class="button sm">Copy link</button>
          <Menu label="Issue actions" {items} align="end">
            {#snippet trigger(props)}
              <button {...props} class="icon-button" aria-label="More">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <circle cx="5" cy="12" r="1.8" /><circle
                    cx="12"
                    cy="12"
                    r="1.8"
                  /><circle cx="19" cy="12" r="1.8" />
                </svg>
              </button>
            {/snippet}
          </Menu>
        {/snippet}
        <div class="props">
          <span class="muted">Status</span>
          <Select label="Status" options={statuses} bind:value={status}>
            {#snippet icon(option)}<StatusRing
                status={option.value}
              />{/snippet}
          </Select>
          <span class="muted">Priority</span>
          <Select label="Priority" options={priorities} bind:value={priority} />
        </div>
        <p>
          The panel is solid and owns its stacking context, so the list behind
          never shows through. Open a select near the bottom: the list floats
          above the panel and can't be clipped by it.
        </p>
      </Panel>
    </div>
  </section>
  <KbdDemo />
  <BadgeDemo />
  <ProgressDemo />
  <ChecksDemo />
  <ToggleDemo />
  <SegmentedDemo />
  <StatusDemo />
  <EmptyDemo />
  <HeaderDemo />
  <SidebarDemo />
  <TabBarDemo />
  <ListDemo />
  <BoardDemo />
  <ToastDemo />
  <QuickAddDemo />
  <ComboboxDemo />
  <PaletteDemo />
  <DateDemo />
  <ProseDemo />
  <YearDemo />
  <TimerDemo />
  <ProgressCountDemo />
  <ParentLineDemo />
  <TreeDemo />
  <DisclosureDemo />
  <FieldDemo />
  <MenuDemo />
  <SheetDemo />
  <IconDemo />
  <HighlightDemo />
  <DotDemo />
</main>

<style>
  .fields {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--mica-space-4);
    align-items: start;
  }
  main {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-10);
    max-width: 1100px;
    margin: 0 auto;
    padding: var(--mica-space-12) var(--mica-space-6);
  }
  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--mica-space-4);
  }
  h1 + p {
    margin: var(--mica-space-1) 0 0;
    color: var(--mica-text-2);
  }
  section > h2 {
    margin: 0 0 var(--mica-space-3);
    color: var(--mica-text-2);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
    letter-spacing: var(--mica-tracking-normal);
  }
  .labels {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-2);
  }
  .labels .label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 22px;
    padding: 0 8px;
    border-radius: var(--mica-radius-full);
    font: var(--mica-type-small);
  }
  .labels i {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .type {
    display: grid;
    gap: var(--mica-space-3);
    justify-items: start;
  }
  .display {
    font: var(--mica-type-display);
    letter-spacing: var(--mica-tracking-tighter);
  }
  .body-lg {
    max-width: 60ch;
    font: var(--mica-type-body-lg);
  }
  .card {
    padding: var(--mica-space-6);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-bg-subtle);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--mica-space-4);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-sm);
    font-weight: var(--mica-weight-medium);
  }
  .field :global(.trigger) {
    width: 200px;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-3);
  }
  .swatch {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 80px;
  }
  .swatch span {
    height: 32px;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
  }
  code {
    padding: 0;
    background: none;
    color: var(--mica-text-2);
    font: var(--mica-weight-medium) var(--mica-font-size-xs) /
      var(--mica-leading) var(--mica-font-mono);
  }
  .scale {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    height: 24px;
    margin-top: var(--mica-space-4);
    overflow: hidden;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-md);
  }
  .button {
    height: var(--mica-control-md);
    padding: 0 var(--mica-space-3);
    border: 1px solid var(--mica-line-strong);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    color: var(--mica-text);
    font: inherit;
    font-weight: var(--mica-weight-medium);
  }
  .button.sm {
    height: var(--mica-control-sm);
    padding: 0 9px;
    border-radius: var(--mica-radius-sm);
    font-size: var(--mica-font-size-sm);
  }
  .icon-button {
    display: grid;
    place-items: center;
    width: var(--mica-control-md);
    height: var(--mica-control-md);
    border: 0;
    border-radius: var(--mica-radius-md);
    background: var(--mica-hover);
    color: var(--mica-text-2);
  }
  .muted {
    color: var(--mica-text-2);
  }
  .check {
    display: inline-flex;
    align-items: center;
    gap: var(--mica-space-2);
    margin-bottom: var(--mica-space-3);
  }
  .stage {
    position: relative;
    height: 420px;
    overflow: hidden;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-bg);
  }
  .list-row {
    display: flex;
    align-items: center;
    gap: var(--mica-space-3);
    height: 38px;
    padding: 0 var(--mica-space-4);
    border-bottom: 1px solid var(--mica-line);
  }
  .props {
    display: grid;
    grid-template-columns: 80px minmax(0, 220px);
    align-items: center;
    gap: var(--mica-space-2) var(--mica-space-3);
  }
  p {
    color: var(--mica-text-2);
  }
</style>
