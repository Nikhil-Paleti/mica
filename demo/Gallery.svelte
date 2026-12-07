<script lang="ts">
  // The gallery: every component in every state, light and dark side by side.
  // URL: ?c=<id> shows one component, ?theme=light|dark one theme,
  // ?w=phone panes 375px wide. Overlays (menus, dialogs) open in the page's
  // theme, which follows the one chosen here, or the system for "Both".
  import { SegmentedControl, TextField } from "../src";
  import Pane from "./gallery/Pane.svelte";
  import { groups } from "./gallery/registry";
  import logo from "../src/logo/favicon.svg";

  type Themes = "both" | "light" | "dark";
  type Width = "full" | "phone";

  const params = new URLSearchParams(location.search);
  let themes: Themes = $state((params.get("theme") as Themes) ?? "both");
  let width: Width = $state(params.get("w") === "phone" ? "phone" : "full");
  let only = $state(params.get("c") ?? "");
  let query = $state("");

  $effect(() => {
    const next = new URLSearchParams();
    if (only) next.set("c", only);
    if (themes !== "both") next.set("theme", themes);
    if (width === "phone") next.set("w", "phone");
    const search = next.size ? `?${next}` : "";
    history.replaceState(
      null,
      "",
      `${location.pathname}${search}${location.hash}`,
    );
  });

  $effect(() => {
    const root = document.documentElement;
    if (themes === "both") delete root.dataset.theme;
    else root.dataset.theme = themes;
  });

  const shown = $derived(
    themes === "both" ? (["light", "dark"] as const) : ([themes] as const),
  );
  const visible = $derived(
    groups
      .map((group) => ({
        ...group,
        entries: group.entries.filter(
          (entry) =>
            (!only || entry.id === only) &&
            entry.name.toLowerCase().includes(query.trim().toLowerCase()),
        ),
      }))
      .filter((group) => group.entries.length),
  );
</script>

<div class="page" class:phone={width === "phone"}>
  <header class="bar">
    <a class="brand" href="./" onclick={() => (only = "")}>
      <img src={logo} alt="" width="20" height="20" />
      mica <span>gallery</span>
    </a>
    <div class="controls">
      <TextField
        label="Filter"
        hideLabel
        type="search"
        size="sm"
        placeholder="Filter components"
        bind:value={query}
      />
      <SegmentedControl
        label="Themes"
        size="sm"
        bind:value={themes}
        options={[
          { value: "both", label: "Both" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
      <SegmentedControl
        label="Width"
        size="sm"
        bind:value={width}
        options={[
          { value: "full", label: "Full" },
          { value: "phone", label: "Phone" },
        ]}
      />
    </div>
  </header>

  <nav aria-label="Components">
    {#each groups as group (group.name)}
      <p>{group.name}</p>
      {#each group.entries as entry (entry.id)}
        <a
          href="?c={entry.id}"
          aria-current={only === entry.id ? "page" : undefined}
          onclick={(event) => {
            event.preventDefault();
            only = only === entry.id ? "" : entry.id;
            scrollTo(0, 0);
          }}
        >
          {entry.name}
        </a>
      {/each}
    {/each}
  </nav>

  <main id="top">
    {#each visible as group (group.name)}
      <h2 class="group">{group.name}</h2>
      {#each group.entries as entry (entry.id)}
        <article id={entry.id} class="entry" data-count={shown.length}>
          {#each shown as theme, index (theme)}
            <Pane {theme} primary={index === 0} demo={entry.demo} />
          {/each}
        </article>
      {/each}
    {:else}
      <p class="none">No component matches “{query}”.</p>
    {/each}
  </main>
</div>

<style>
  .page {
    --nav: 220px;
    --pane: 520px;
    display: grid;
    grid-template-columns: var(--nav) minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    min-height: 100dvh;
  }
  .phone {
    --pane: 375px;
  }
  .bar {
    position: sticky;
    top: 0;
    z-index: 10;
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--mica-space-3);
    padding: var(--mica-space-3) var(--mica-space-5);
    border-bottom: 1px solid var(--mica-line);
    background: var(--mica-bg);
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: var(--mica-space-2);
    color: var(--mica-text);
    font-weight: var(--mica-weight-semibold);
    text-decoration: none;
  }
  .brand span {
    color: var(--mica-text-3);
    font-weight: var(--mica-weight-regular);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-2);
  }
  nav {
    position: sticky;
    top: 57px;
    align-self: start;
    display: grid;
    max-height: calc(100dvh - 57px);
    overflow-y: auto;
    padding: var(--mica-space-4) var(--mica-space-3);
    border-right: 1px solid var(--mica-line);
  }
  nav p {
    margin: var(--mica-space-4) var(--mica-space-2) var(--mica-space-1);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-weight: var(--mica-weight-medium);
  }
  nav p:first-child {
    margin-top: 0;
  }
  nav a {
    padding: 5px var(--mica-space-2);
    border-radius: var(--mica-radius-md);
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-sm);
    text-decoration: none;
  }
  nav a:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  nav a[aria-current="page"] {
    background: var(--mica-press);
    color: var(--mica-text);
  }
  main {
    display: grid;
    align-content: start;
    gap: var(--mica-space-5);
    min-width: 0;
    padding: var(--mica-space-5);
  }
  .group {
    margin: var(--mica-space-4) 0 0;
    color: var(--mica-text-3);
    font: var(--mica-type-label);
  }
  .group:first-child {
    margin-top: 0;
  }
  .entry {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, var(--pane)), 1fr)
    );
    gap: var(--mica-space-4);
    align-items: start;
  }
  .phone .entry {
    grid-template-columns: repeat(auto-fill, minmax(0, var(--pane)));
  }
  .none {
    color: var(--mica-text-3);
  }
  @media (max-width: 800px) {
    .page {
      grid-template-columns: minmax(0, 1fr);
    }
    nav {
      display: none;
    }
    main {
      padding: var(--mica-space-3);
    }
  }
</style>
