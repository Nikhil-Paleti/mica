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
    /** Name of the back button. */
    back: string;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";
  import Button from "../inputs/Button.svelte";
  import { withLabels } from "../utils/locale";
  import { scrollerOf } from "../utils/scroller";

  interface Props extends Omit<HTMLAttributes<HTMLElement>, "class" | "title"> {
    /** The page's name. Truncates before anything overlaps. */
    title: string;
    /**
     * A back button before the title, for a page opened from another: where
     * it goes, as an address or a function. With `size="lg"` it gets a row
     * of its own with the actions, over the title.
     */
    back?: string | (() => void);
    /** Where the page sits: ["Projects", "Beta launch"]. The title is added as the current page. */
    breadcrumb?: Crumb[];
    /** One line under the title. */
    description?: string;
    /** Leading icon or color dot for the title. */
    icon?: Snippet;
    /** Right side: view switches, filters, then the page's "New X" button last. Beside `back`, two icon buttons at most. */
    actions?: Snippet;
    /** A row under the header for tabs or filters. */
    below?: Snippet;
    /**
     * Sticks to the top of what scrolls, and fills with
     * `--mica-surface-container` while the page is under it. With
     * `size="lg"` the title scrolls away and shows in the bar instead.
     */
    sticky?: boolean;
    /**
     * `md`: a slim bar with a line under it, for most pages. `lg`: a large
     * title with the description under it and no line, for a page set in a
     * Panel, such as a day page in an app frame. Both start their title
     * 16px in, where the ListRows under them start. Default `md`.
     */
    size?: "md" | "lg";
    /**
     * Its own words, for another language; each one left out stays English.
     * `breadcrumb`: "Breadcrumb"; `back`: "Back".
     */
    labels?: Partial<PageHeaderLabels>;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    title,
    back,
    breadcrumb = [],
    description,
    icon,
    actions,
    below,
    sticky = false,
    size = "md",
    labels,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels({ breadcrumb: "Breadcrumb", back: "Back" }, labels),
  );
  /** The large title sits under a bar with the back button and actions. */
  const tall = $derived(size === "lg" && (sticky || !!back));

  let headingHeight = $state(0);
  /** Stuck, with the page scrolled under it. */
  let under = $state(false);

  function watchScroll(header: HTMLElement) {
    if (!sticky) return;
    const scroller = scrollerOf(header);
    const page = scroller === scrollerOf(document.body);
    const see = () => {
      const edge = page ? 0 : scroller.getBoundingClientRect().top;
      const top = header.getBoundingClientRect().top - edge;
      const stuckAt = parseFloat(getComputedStyle(header).top) || 0;
      under = scroller.scrollTop > 0 && top <= stuckAt + 1;
    };
    see();
    const target = page ? document : scroller;
    target.addEventListener("scroll", see, { passive: true });
    return () => {
      target.removeEventListener("scroll", see);
      under = false;
    };
  }
</script>

{#snippet heading()}
  <div class="mica-page-header-heading" bind:offsetHeight={headingHeight}>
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
              <Icon
                name="chevron-right"
                size="sm"
                class="mica-page-header-sep"
              />
            </li>
          {/each}
          <li aria-current="page" class="mica-page-header-current">
            {#if icon}<span class="mica-page-header-icon" aria-hidden="true">
                {@render icon()}
              </span>{/if}
            <h1 class="mica-page-header-title">{title}</h1>
          </li>
        </ol>
      </nav>
    {:else}
      <div class="mica-page-header-current">
        {#if icon}<span class="mica-page-header-icon" aria-hidden="true">
            {@render icon()}
          </span>{/if}
        <h1 class="mica-page-header-title">{title}</h1>
      </div>
    {/if}
    {#if description}<p class="mica-page-header-description">
        {description}
      </p>{/if}
  </div>
{/snippet}

<header
  {...rest}
  bind:this={ref}
  class={["mica-page-header", size, className]}
  class:sticky
  class:tall
  class:under
  style:--heading={tall && sticky ? `${headingHeight}px` : undefined}
  {@attach watchScroll}
>
  <div class="mica-page-header-bar">
    {#if back}
      <Button
        variant="ghost"
        class="mica-page-header-back"
        label={words.back}
        {...typeof back === "string" ? { href: back } : { onclick: back }}
      >
        {#snippet icon()}<Icon name="arrow-left" />{/snippet}
      </Button>
    {/if}
    {#if !tall}{@render heading()}
    {:else if sticky}
      <span class="mica-page-header-name" aria-hidden="true">{title}</span>
    {/if}
    {#if actions}<div class="mica-page-header-actions">
        {@render actions()}
      </div>{/if}
  </div>
  {#if tall}{@render heading()}{/if}
  {#if below}<div class="mica-page-header-below">{@render below()}</div>{/if}
</header>

<style>
  @layer mica {
    .mica-page-header {
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
      background: var(--mica-surface);
    }
    .sticky {
      position: sticky;
      top: 0;
      z-index: var(--mica-z-sticky);
      transition: background-color var(--mica-duration-short4)
        var(--mica-easing-standard);
    }
    /* Material's app bar on scroll: a fill, no shadow. */
    .sticky.under {
      background: var(--mica-surface-container);
    }
    .mica-page-header-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--mica-space-2) var(--mica-space-4);
      min-height: var(--mica-header-height);
      padding: var(--mica-space-2) var(--mica-space-4);
    }
    /* Material's leading button: its icon 16px in, the title 56px in. */
    .mica-page-header :global(.mica-page-header-back) {
      flex: none;
      margin: 0 calc(-1 * var(--mica-space-2));
    }
    /* Its width never comes from the title, so a long title truncates
       instead of widening whatever holds the header. */
    .mica-page-header-heading {
      flex: 1 1 200px;
      min-width: 0;
      contain: inline-size;
    }
    /* Two icon buttons fit beside it on the narrowest phone. */
    .mica-page-header-bar
      > :global(.mica-page-header-back + .mica-page-header-heading) {
      flex-basis: var(--mica-space-16);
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
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
    }
    li a,
    li button {
      padding: 2px var(--mica-space-1);
      border: 0;
      border-radius: var(--mica-shape-extra-small);
      background: none;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    li span:not(.mica-page-header-icon) {
      padding: 2px var(--mica-space-1);
    }
    li a:hover,
    li button:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-on-surface);
    }
    li a:focus-visible,
    li button:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    li:first-child :is(a, button, span:not(.mica-page-header-icon)) {
      margin-left: calc(-1 * var(--mica-space-1));
    }
    li :global(.mica-page-header-sep) {
      color: var(--mica-on-surface-variant);
    }
    .mica-page-header-current {
      display: flex;
      flex: 1 1 auto;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
    }
    li.mica-page-header-current {
      padding-left: var(--mica-space-1);
    }
    .mica-page-header-title {
      min-width: 0;
      margin: 0;
      overflow: hidden;
      color: var(--mica-on-surface);
      font: var(--mica-type-title-large);
      letter-spacing: var(--mica-tracking-title-large);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-page-header-icon {
      display: inline-flex;
      flex: none;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      color: var(--mica-on-surface);
    }
    .mica-page-header-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-page-header-description {
      margin: 0;
      overflow: hidden;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-page-header-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      gap: var(--mica-space-2);
      margin-left: auto;
    }
    .mica-page-header-below {
      padding: 0 var(--mica-space-4) var(--mica-space-2);
    }

    /* lg: a large title, the description under it, no line or fill. */
    .lg {
      border-bottom: 0;
      background: transparent;
    }
    /* Same side padding as a ListRow, so the title lines up with the
       rows' text below it. */
    .lg .mica-page-header-bar {
      align-items: flex-start;
      padding: var(--mica-space-6) var(--mica-space-4) var(--mica-space-2);
    }
    .lg ol {
      flex-wrap: wrap;
    }
    /* The breadcrumb sits on its own line above the title. */
    .lg li.mica-page-header-current {
      flex-basis: 100%;
      padding-left: 0;
    }
    .lg li:nth-last-child(2) :global(.mica-page-header-sep) {
      display: none;
    }
    .lg .mica-page-header-title {
      font: var(--mica-type-headline-medium);
      letter-spacing: var(--mica-tracking-headline-medium);
    }
    .lg .mica-page-header-description {
      margin-top: var(--mica-space-1);
    }
    .lg .mica-page-header-below {
      padding: 0 var(--mica-space-4) var(--mica-space-2);
    }

    /* With a back button, Material's medium app bar: the bar as at md, and
       the title under it on up to two lines. */
    .tall .mica-page-header-bar {
      align-items: center;
      padding: var(--mica-space-2) var(--mica-space-4);
    }
    /* It sticks once its title has scrolled away under the bar, which stays
       at the top all along. */
    .tall.sticky {
      top: calc(-1 * var(--heading));
      background: var(--mica-surface);
    }
    .tall.sticky.under {
      background: var(--mica-surface-container);
    }
    .tall.sticky .mica-page-header-bar {
      position: sticky;
      top: 0;
      z-index: 1;
      background: inherit;
    }
    .mica-page-header-name {
      flex: 1 1 var(--mica-space-16);
      min-width: 0;
      overflow: hidden;
      font: var(--mica-type-title-large);
      letter-spacing: var(--mica-tracking-title-large);
      text-overflow: ellipsis;
      white-space: nowrap;
      opacity: 0;
      translate: 0 calc(var(--mica-space-3) * var(--mica-motion));
      transition:
        opacity max(var(--mica-duration-short3), var(--mica-reduced-fade))
          linear,
        translate var(--mica-duration-short4) var(--mica-easing-standard);
    }
    .under .mica-page-header-name {
      opacity: 1;
      translate: 0 0;
    }
    .tall .mica-page-header-heading {
      padding: 0 var(--mica-space-4) var(--mica-space-3);
    }
    .tall .mica-page-header-title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      white-space: normal;
    }
  }
</style>
