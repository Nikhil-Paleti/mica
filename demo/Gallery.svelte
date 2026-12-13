<script lang="ts">
  // The docs site: every component, grouped as in src/, light and dark side
  // by side. URL: ?g=<group> shows one group, ?c=<id> one entry,
  // ?theme=light|dark one theme, ?w=phone panes 375px wide. Overlays (menus,
  // dialogs) open in the page's theme, which follows the one chosen here, or
  // the system for "Both".
  import { SegmentedControl, TextField } from "../src";
  import ComponentDocs from "./docs/ComponentDocs.svelte";
  import Pane from "./gallery/Pane.svelte";
  import { groups, type Entry, type Group } from "./gallery/registry";
  import logo from "../src/logo/favicon.svg";

  type Themes = "both" | "light" | "dark";
  type Width = "full" | "phone";

  const params = new URLSearchParams(location.search);
  let themes: Themes = $state((params.get("theme") as Themes) ?? "both");
  let width: Width = $state(params.get("w") === "phone" ? "phone" : "full");
  let only = $state(params.get("c") ?? "");
  let group = $state(params.get("g") ?? "");
  let query = $state("");

  const url = (next: { c?: string; g?: string }) => {
    const search = new URLSearchParams();
    if (next.c) search.set("c", next.c);
    else if (next.g) search.set("g", next.g);
    if (themes !== "both") search.set("theme", themes);
    if (width === "phone") search.set("w", "phone");
    return `${location.pathname}${search.size ? `?${search}` : ""}`;
  };

  /** Moves to a page and keeps it in history, so Back works. */
  function go(event: MouseEvent, next: { c?: string; g?: string }) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button)
      return;
    event.preventDefault();
    only = next.c ?? "";
    group = next.c ? "" : (next.g ?? "");
    history.pushState(null, "", url(next));
    scrollTo(0, 0);
  }

  $effect(() => {
    history.replaceState(null, "", url({ c: only, g: group }));
  });

  $effect(() => {
    const root = document.documentElement;
    if (themes === "both") delete root.dataset.theme;
    else root.dataset.theme = themes;
  });

  function onpopstate() {
    const next = new URLSearchParams(location.search);
    only = next.get("c") ?? "";
    group = next.get("g") ?? "";
  }

  const shown = $derived(
    themes === "both" ? (["light", "dark"] as const) : ([themes] as const),
  );
  const matches = (entry: Entry) =>
    entry.name.toLowerCase().includes(query.trim().toLowerCase());
  const filtered = $derived(
    groups
      .map((g) => ({ ...g, entries: g.entries.filter(matches) }))
      .filter((g) => g.entries.length),
  );
  const entry = $derived(
    groups.flatMap((g) => g.entries).find((e) => e.id === only),
  );
  const home = $derived(
    groups.find((g) => g.entries.some((e) => e.id === only)) ??
      groups.find((g) => g.id === group),
  );
  const visible: Group[] = $derived(
    entry && home
      ? [{ ...home, entries: [entry] }]
      : home
        ? [home]
        : query.trim()
          ? filtered
          : [],
  );
  const names = (g: Group) => g.entries.flatMap((e) => e.components);
</script>

<svelte:window {onpopstate} />

<div class="page" class:phone={width === "phone"}>
  <header class="bar">
    <a class="brand" href={url({})} onclick={(event) => go(event, {})}>
      <img src={logo} alt="" width="20" height="20" />
      mica <span>docs</span>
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
    {#each filtered as g (g.id)}
      <a
        class="group-link"
        href={url({ g: g.id })}
        aria-current={!only && group === g.id ? "page" : undefined}
        onclick={(event) => go(event, { g: g.id })}
      >
        {g.name}
      </a>
      {#each g.entries as e (e.id)}
        <a
          href={url({ c: e.id })}
          aria-current={only === e.id ? "page" : undefined}
          onclick={(event) => go(event, { c: e.id })}
        >
          {e.name}
        </a>
      {/each}
    {/each}
  </nav>

  <main id="top">
    {#if visible.length}
      {#each visible as g (g.id)}
        <div class="heading">
          {#if entry}
            <a
              class="crumb"
              href={url({ g: g.id })}
              onclick={(event) => go(event, { g: g.id })}
            >
              {g.name}
            </a>
            <h1>{entry.name}</h1>
          {:else}
            <h1>{g.name}</h1>
            <p>{g.about}</p>
          {/if}
          {#if names(g).length && g.id !== "foundations"}
            <code class="import">
              import {"{"}
              {(entry ? entry.components : names(g)).join(", ")}
              {"}"} from "mica/{g.id}";
            </code>
          {/if}
        </div>
        {#each g.entries as e (e.id)}
          <article id={e.id} class="entry" data-count={shown.length}>
            {#each shown as theme, index (theme)}
              <Pane {theme} primary={index === 0} demo={e.demo} />
            {/each}
          </article>
          {#if entry}
            {#each e.components as name (name)}
              <ComponentDocs {name} heading={e.components.length > 1} />
            {/each}
          {/if}
        {/each}
      {/each}
    {:else if query.trim()}
      <p class="none">No component matches “{query}”.</p>
    {:else}
      <div class="heading">
        <h1>mica</h1>
        <p>
          Design tokens and Svelte 5 components, in twelve groups. Import from
          <code>mica</code>, or from one group, as in <code>mica/inputs</code>.
        </p>
      </div>
      <div class="cards">
        {#each groups as g (g.id)}
          <a
            class="card"
            href={url({ g: g.id })}
            onclick={(event) => go(event, { g: g.id })}
          >
            <strong>{g.name}</strong>
            <span>{g.about}</span>
            <span class="count">
              {g.entries.length}
              {g.entries.length === 1 ? "page" : "pages"}
            </span>
          </a>
        {/each}
      </div>
    {/if}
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
  nav .group-link {
    margin-top: var(--mica-space-3);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-weight: var(--mica-weight-medium);
  }
  nav .group-link:first-child {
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
  .heading {
    display: grid;
    gap: var(--mica-space-2);
    justify-items: start;
  }
  .heading + .heading,
  .entry + .heading {
    margin-top: var(--mica-space-5);
  }
  h1 {
    margin: 0;
    font: var(--mica-type-h2);
    letter-spacing: var(--mica-tracking-tight);
  }
  .heading p {
    margin: 0;
    max-width: 60ch;
    color: var(--mica-text-2);
  }
  .crumb {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    text-decoration: none;
  }
  .crumb:hover {
    color: var(--mica-text);
  }
  code {
    font-family: var(--mica-font-mono);
    font-size: var(--mica-font-size-sm);
  }
  .import {
    padding: var(--mica-space-1) var(--mica-space-2);
    border-radius: var(--mica-radius-md);
    background: var(--mica-bg-subtle);
    color: var(--mica-text-2);
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--mica-space-3);
  }
  .card {
    display: grid;
    gap: var(--mica-space-1);
    padding: var(--mica-space-4);
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-sm);
    text-decoration: none;
  }
  .card:hover {
    background: var(--mica-hover);
  }
  .card strong {
    color: var(--mica-text);
    font-weight: var(--mica-weight-semibold);
  }
  .count {
    color: var(--mica-text-3);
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
