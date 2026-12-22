<script lang="ts">
  import {
    AppMark,
    Icon,
    ListRow,
    NavItem,
    SegmentedControl,
    appAccent,
  } from "../../src";
  import Section from "./Section.svelte";

  type Choice = "default" | "teal" | "purple" | "orange";
  let choice = $state<Choice>("default");
  const options: { value: Choice; label: string }[] = [
    { value: "default", label: "Default" },
    { value: "teal", label: "Teal" },
    { value: "purple", label: "Purple" },
    { value: "orange", label: "Orange" },
  ];
  let page = $state("Today");
  let row = $state(1);
</script>

<Section
  title="App accent"
  note="An app's own color, set once with appAccent(). It marks where you are (the current nav item, row and tab) and the app's mark; buttons, checked controls and focus keep the primary color. Default follows it."
>
  <div class="v3-stack">
    <div class="picker">
      <SegmentedControl
        label="App accent"
        size="sm"
        {options}
        bind:value={choice}
      />
    </div>
    <div
      class="frame"
      style={choice === "default" ? undefined : appAccent(choice)}
    >
      <nav class="nav" aria-label="Sample app">
        <div class="brand">
          <AppMark name="Sample" icon="check" size="sm" decorative />
          <span>Sample</span>
        </div>
        {#each ["Today", "Upcoming", "Habits"] as label (label)}
          <NavItem
            {label}
            active={page === label}
            onclick={() => (page = label)}
          >
            {#snippet icon()}<Icon
                name={label === "Habits" ? "repeat" : "calendar"}
              />{/snippet}
          </NavItem>
        {/each}
      </nav>
      <div class="rows">
        {#each ["Write the weekly note", "Review pull requests", "Plan the trip"] as text, index (text)}
          <ListRow current={row === index} onclick={() => (row = index)}>
            {text}
          </ListRow>
        {/each}
      </div>
    </div>
  </div>
</Section>

<style>
  .picker {
    min-width: 0;
    overflow-x: auto;
  }
  .frame {
    display: grid;
    grid-template-columns: minmax(0, 180px) minmax(0, 1fr);
    gap: var(--mica-space-4);
    padding: var(--mica-space-3);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg);
  }
  .nav,
  .rows {
    display: grid;
    align-content: start;
    min-width: 0;
  }
  .nav {
    gap: 2px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    padding: 0 var(--mica-space-2) var(--mica-space-2);
    font: var(--mica-type-label);
  }
  @media (max-width: 520px) {
    .frame {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
