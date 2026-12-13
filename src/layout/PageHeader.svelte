<script lang="ts" module>
  export interface Crumb {
    label: string;
    /** A link, or leave it out and use `onclick`. The last crumb is the current page. */
    href?: string;
    onclick?: () => void;
  }

  /** The words a PageHeader says of its own. Pass any of them in `labels`. */
  export interface PageHeaderLabels {
    /** Name of the breadcrumb's navigation landmark. */
    breadcrumb: string;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import Icon from "../icons/Icon.svelte";
  import { withLabels } from "../utils/locale";

  interface Props {
    /** The page's name. Truncates before anything overlaps. */
    title: string;
    /** Where the page sits: ["Projects", "Beta launch"]. The title is added as the current page. */
    breadcrumb?: Crumb[];
    /** One line under the title. */
    description?: string;
    /** Leading icon or color dot for the title. */
    icon?: Snippet;
    /** Right side: view switches, filters, then the page's "New X" button last. */
    actions?: Snippet;
    /** A row under the header for tabs or filters. */
    below?: Snippet;
    /** Sticks to the top of its scroll container. */
    sticky?: boolean;
    /**
     * Its own words, for another language; each one left out stays English.
     * `breadcrumb`: "Breadcrumb".
     */
    labels?: Partial<PageHeaderLabels>;
    class?: string;
  }

  let {
    title,
    breadcrumb = [],
    description,
    icon,
    actions,
    below,
    sticky = false,
    labels,
    class: className = "",
  }: Props = $props();

  const words = $derived(withLabels({ breadcrumb: "Breadcrumb" }, labels));
</script>

<header class="mica-page-header page-header {className}" class:sticky>
  <div class="bar">
    <div class="heading">
      {#if breadcrumb.length}
        <nav aria-label={words.breadcrumb}>
          <ol>
            {#each breadcrumb as crumb, index (index)}
              <li>
                {#if crumb.href}
                  <a href={crumb.href} onclick={crumb.onclick}>{crumb.label}</a>
                {:else if crumb.onclick}
                  <button type="button" onclick={crumb.onclick}>
                    {crumb.label}
                  </button>
                {:else}
                  <span>{crumb.label}</span>
                {/if}
                <Icon name="chevron-right" size="sm" class="sep" />
              </li>
            {/each}
            <li aria-current="page" class="current">
              {#if icon}<span class="icon" aria-hidden="true">
                  {@render icon()}
                </span>{/if}
              <h1 class="title">{title}</h1>
            </li>
          </ol>
        </nav>
      {:else}
        <div class="current">
          {#if icon}<span class="icon" aria-hidden="true">
              {@render icon()}
            </span>{/if}
          <h1 class="title">{title}</h1>
        </div>
      {/if}
      {#if description}<p class="description">{description}</p>{/if}
    </div>
    {#if actions}<div class="actions">{@render actions()}</div>{/if}
  </div>
  {#if below}<div class="below">{@render below()}</div>{/if}
</header>

<style>
  .page-header {
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    background: var(--mica-bg);
  }
  .sticky {
    position: sticky;
    top: 0;
    z-index: var(--mica-z-sticky);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--mica-space-2) var(--mica-space-4);
    min-height: var(--mica-header-height);
    padding: var(--mica-space-2) var(--mica-space-4);
  }
  .heading {
    flex: 1 1 200px;
    min-width: 0;
  }
  ol {
    display: flex;
    align-items: center;
    min-width: 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    flex: none;
    align-items: center;
    gap: 2px;
    min-width: 0;
    color: var(--mica-text-2);
    font: var(--mica-type-label);
  }
  li a,
  li button {
    padding: 2px var(--mica-space-1);
    border: 0;
    border-radius: var(--mica-radius-xs);
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }
  li span:not(.icon) {
    padding: 2px var(--mica-space-1);
  }
  li a:hover,
  li button:hover {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  li a:focus-visible,
  li button:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
  li:first-child :is(a, button, span:not(.icon)) {
    margin-left: calc(-1 * var(--mica-space-1));
  }
  li :global(.sep) {
    color: var(--mica-text-3);
  }
  .current {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  li.current {
    padding-left: var(--mica-space-1);
  }
  .title {
    min-width: 0;
    margin: 0;
    overflow: hidden;
    color: var(--mica-text);
    font: var(--mica-type-label);
    font-weight: var(--mica-weight-semibold);
    letter-spacing: var(--mica-tracking-normal);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .icon {
    display: inline-flex;
    flex: none;
    width: var(--mica-icon-md);
    height: var(--mica-icon-md);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .description {
    margin: 2px 0 0;
    overflow: hidden;
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--mica-space-2);
    margin-left: auto;
  }
  .below {
    padding: 0 var(--mica-space-4) var(--mica-space-2);
  }
</style>
