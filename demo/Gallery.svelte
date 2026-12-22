<script lang="ts">
  // The docs site: every component, grouped as in src/. It follows the
  // device's theme until one is picked, which index.html applies before the
  // first paint. Each page has its own address (see routes.ts);
  // ?theme=light|dark opens it in that theme and ?w=phone makes demos 375px
  // wide. The search box in the sidebar filters by name, and the home page has
  // the install line and a card per group. The guides in docs/ are pages too,
  // read in as HTML by demo/docs/plugin.ts, and each entry page shows its
  // demo's source to copy (examples.ts).
  import { MediaQuery } from "svelte/reactivity";
  import { Button, Icon, SegmentedControl, TextField } from "../src";
  import ComponentDocs from "./docs/ComponentDocs.svelte";
  import CopyButton from "./docs/CopyButton.svelte";
  import Example from "./docs/Example.svelte";
  import { examples } from "./examples";
  import { groups, type Entry, type Group } from "./gallery/registry";
  import { guides } from "./guides";
  import written from "virtual:mica-guides";
  import "../src/prose.css";
  import { markdownPath } from "./markdown";
  import { pageOf, pathOf, type Page } from "./routes";
  import { install, meta, repo, setup } from "./site";
  import logo from "../src/logo/favicon.svg";

  type Theme = "light" | "dark";
  type Width = "full" | "phone";

  // The page's address: the browser's, or the one a page is built for.
  let { address = location.pathname + location.search }: { address?: string } =
    $props();

  // svelte-ignore state_referenced_locally
  const at = new URL(address, "http://docs");
  const params = at.searchParams;
  const start = pageOf(at.pathname, at.search);
  // A ?theme= link keeps its theme in the address until another is picked.
  let linked = $state(params.has("theme"));
  // Built pages don't know the theme: neither is chosen until they come alive.
  const root = globalThis.document?.documentElement;
  const dark = new MediaQuery("(prefers-color-scheme: dark)");
  let picked = $state(root?.dataset.theme as Theme | undefined);
  const theme = $derived(picked ?? (root && (dark.current ? "dark" : "light")));
  const narrow = new MediaQuery("(max-width: 800px)");
  let width: Width = $state(params.get("w") === "phone" ? "phone" : "full");
  let only = $state(start.c ?? "");
  let group = $state(start.g ?? "");
  let guide = $state(start.p ?? "");
  let query = $state("");

  const url = (next: Page) => {
    const search = new URLSearchParams();
    if (linked && picked) search.set("theme", picked);
    if (width === "phone") search.set("w", "phone");
    return `${pathOf(next)}${search.size ? `?${search}` : ""}`;
  };

  /** Moves to a page and keeps it in history, so Back works. */
  function go(event: MouseEvent, next: Page) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button)
      return;
    event.preventDefault();
    // On a phone the results are over the page they open: put them away.
    if (narrow.current) query = "";
    only = next.c ?? "";
    group = next.c ? "" : (next.g ?? "");
    guide = next.p ?? "";
    history.pushState(null, "", url(next));
    scrollTo(0, 0);
  }

  $effect(() => {
    const next = url({ c: only, g: group, p: guide });
    history.replaceState(null, "", next + location.hash);
  });

  /** Keeps the theme for every page and the next visit. */
  function pick(next?: Theme) {
    if (!next) return;
    linked = false;
    picked = root.dataset.theme = next;
    localStorage.setItem("mica-theme", next);
  }

  function onpopstate() {
    const next = pageOf(location.pathname, location.search);
    only = next.c ?? "";
    group = next.g ?? "";
    guide = next.p ?? "";
  }

  const version = __MICA_VERSION__;
  const base = import.meta.env.BASE_URL;

  /** An entry matches by its own name or any component it shows. */
  const matches = (entry: Entry) => {
    const q = query.trim().toLowerCase();
    return [entry.name, ...entry.components].some((n) =>
      n.toLowerCase().includes(q),
    );
  };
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
  const about = $derived(meta({ c: only, g: group, p: guide }));
  const text = $derived(written[guide]);
</script>

<svelte:window {onpopstate} />

<svelte:head>
  <title>{about.title}</title>
  <meta name="description" content={about.description} />
  <link rel="canonical" href={about.url} />
  <link
    rel="alternate"
    type="text/markdown"
    href={only || group || guide
      ? markdownPath(pathOf({ c: only, g: group, p: guide }))
      : `${base}llms.txt`}
  />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="mica" />
  <meta property="og:title" content={about.title} />
  <meta property="og:description" content={about.description} />
  <meta property="og:url" content={about.url} />
  <meta property="og:image" content={about.image} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta
    property="og:image:alt"
    content="The mica wordmark beside a sheet of its components"
  />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="page" class:phone={width === "phone"}>
  <header class="bar">
    <a class="brand" href={url({})} onclick={(event) => go(event, {})}>
      <img src={logo} alt="" width="20" height="20" />
      mica <span>docs</span>
    </a>
    <span class="version">v{version}</span>
    <div class="controls">
      <SegmentedControl
        label="Theme"
        size="sm"
        bind:value={() => theme, pick}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
      <SegmentedControl
        label="Width"
        class="width"
        size="sm"
        bind:value={width}
        options={[
          { value: "full", label: "Full" },
          { value: "phone", label: "Phone" },
        ]}
      />
      <Button variant="ghost" size="sm" href={repo}>
        {#snippet icon()}<Icon name="external" size="sm" />{/snippet}
        GitHub
      </Button>
    </div>
  </header>

  <aside>
    <div class="search">
      <TextField
        label="Search components"
        hideLabel
        type="search"
        size="sm"
        placeholder="Search components"
        bind:value={query}
      >
        {#snippet icon()}<Icon name="search" size="sm" />{/snippet}
      </TextField>
    </div>
    <nav aria-label="Docs" class:searching={query.trim()}>
      {#if !query.trim()}
        <span class="label">Guides</span>
        {#each guides as p (p.id)}
          <a
            href={url({ p: p.id })}
            aria-current={guide === p.id ? "page" : undefined}
            onclick={(event) => go(event, { p: p.id })}
          >
            {p.name}
          </a>
        {/each}
      {/if}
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
      {:else}
        <p class="none">No matches</p>
      {/each}
    </nav>
  </aside>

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
          {#if (entry ? entry.components : names(g)).length}
            <code class="import">
              import {"{"}
              {(entry ? entry.components : names(g)).join(", ")}
              {"}"} from "mica/{g.id}";
            </code>
          {/if}
        </div>
        {#each g.entries as e (e.id)}
          <article id={e.id} class="entry"><e.demo /></article>
          {@const source = entry && examples[e.id]}
          {#if source}<Example {source} />{/if}
          {#if entry}
            {#each e.components as name (name)}
              <ComponentDocs {name} heading={e.components.length > 1} />
            {/each}
          {/if}
        {/each}
      {/each}
    {:else if query.trim()}
      <p class="none">No component matches “{query}”.</p>
    {:else if text}
      <article class="guide mica-prose">
        {@html text.html}
      </article>
    {:else}
      <div class="heading">
        <h1>mica</h1>
        <p>
          A design system for Svelte 5 apps: CSS design tokens, guidelines and
          more than seventy components built on Bits UI. Quiet and dense, with
          Material 3 colors, type and shapes, Google Sans Flex on the web and
          Roboto Flex on phones, in light and dark.
        </p>
      </div>
      <section class="start" aria-labelledby="install">
        <h2 id="install">Install</h2>
        <p>From a GitHub tag; mica is not on the npm registry.</p>
        <div class="snippet">
          <pre><code>{install}</code></pre>
          <div class="copy">
            <CopyButton text={install} label="Copy install command" />
          </div>
        </div>
        <p>Then import the CSS once and use any component.</p>
        <div class="snippet">
          <pre><code>{setup}</code></pre>
          <div class="copy">
            <CopyButton text={setup} label="Copy imports" />
          </div>
        </div>
        <p class="links">
          <a href={repo}>GitHub</a>
          {#each guides as p (p.id)}
            <a
              href={url({ p: p.id })}
              onclick={(event) => go(event, { p: p.id })}
            >
              {p.name}
            </a>
          {/each}
          <a href="{repo}/blob/main/CHANGELOG.md">Changelog</a>
          <a href="{base}llms.txt">llms.txt</a>
        </p>
      </section>
      <h2 class="groups">Components</h2>
      <div class="cards">
        {#each groups as g (g.id)}
          <a
            class="card"
            href={url({ g: g.id })}
            onclick={(event) => go(event, { g: g.id })}
          >
            <strong>{g.name}</strong>
            <span>{g.about}</span>
            <code>mica/{g.id}</code>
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
    display: grid;
    grid-template-columns: var(--nav) minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    min-height: 100dvh;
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
  .version {
    margin-right: auto;
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-family: var(--mica-font-mono);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-2);
  }
  aside {
    position: sticky;
    top: 57px;
    align-self: start;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    max-height: calc(100dvh - 57px);
    border-right: 1px solid var(--mica-line);
  }
  .search {
    padding: var(--mica-space-3) var(--mica-space-3) 0;
  }
  nav {
    display: grid;
    align-content: start;
    overflow-y: auto;
    padding: var(--mica-space-3);
  }
  nav .none {
    padding: 5px var(--mica-space-2);
    font-size: var(--mica-font-size-sm);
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
  nav .label {
    padding: 5px var(--mica-space-2);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-weight: var(--mica-weight-medium);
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
    grid-template-columns: minmax(0, 1fr);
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
  h2 {
    margin: 0;
    font: var(--mica-type-h3);
  }
  .guide {
    max-width: var(--mica-content-width);
  }
  /* The same title size as every other page. */
  .guide :global(h1) {
    font: var(--mica-type-h2);
    letter-spacing: var(--mica-tracking-tight);
  }
  /* A heading opened by its anchor shows below the sticky bar. */
  .guide :global([id]) {
    scroll-margin-top: calc(57px + var(--mica-space-4));
  }
  .start {
    display: grid;
    gap: var(--mica-space-2);
    max-width: var(--mica-content-width);
  }
  .start p {
    margin: 0;
    color: var(--mica-text-2);
  }
  .snippet {
    display: flex;
    align-items: flex-start;
    min-width: 0;
    border: 1px solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-bg-subtle);
  }
  .copy {
    flex: none;
    padding: var(--mica-space-1);
  }
  pre {
    flex: 1;
    min-width: 0;
    margin: 0;
    padding: var(--mica-space-3) var(--mica-space-4);
    overflow-x: auto;
    border: 0;
    border-radius: 0;
    background: none;
    font: var(--mica-type-small);
    font-family: var(--mica-font-mono);
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-4);
  }
  .groups {
    margin-top: var(--mica-space-3);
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
  .card code {
    justify-self: start;
    color: var(--mica-text-3);
  }
  .count {
    color: var(--mica-text-3);
  }
  .entry {
    min-width: 0;
  }
  .phone .entry {
    max-width: 375px;
  }
  .none {
    color: var(--mica-text-3);
  }
  @media (max-width: 800px) {
    .page {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto 1fr;
    }
    aside {
      position: static;
      border-right: 0;
    }
    /* The bar scrolls away and drops the Width switch, so the page gets the
       screen. */
    .bar {
      position: static;
      padding: var(--mica-space-3) var(--mica-space-4);
    }
    .bar :global(.width) {
      display: none;
    }
    .search {
      padding: var(--mica-space-3) var(--mica-space-4) 0;
    }
    /* No list of pages here: search shows the ones that match. */
    nav:not(.searching) {
      display: none;
    }
    nav {
      padding: var(--mica-space-2) var(--mica-space-4);
    }
    nav a {
      padding-block: var(--mica-space-3);
    }
    main {
      padding: var(--mica-space-4);
    }
  }
</style>
