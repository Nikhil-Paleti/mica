<!--
  A captioned group of NavItems. Inside a Sidebar it is a named group
  (role="group") within the Sidebar's one nav landmark. On its own it is a
  named nav landmark, so it never puts a nav inside a nav.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import "../utils/touch-target.css";
  import Icon from "../icons/Icon.svelte";
  import { insideNav } from "./nav-context";

  interface Props extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "title" | "onclick"
  > {
    /** Small caption above the items, e.g. "Projects". Names the group. */
    title?: string;
    /** Makes the caption a link to a page of its own, such as all projects. */
    href?: string;
    /** The same with a button, or beside `href`. With no `title` it listens on the whole section. */
    onclick?: (event: MouseEvent) => void;
    /** The caption's page is the current one: highlighted and marked aria-current, as in NavItem. */
    active?: boolean;
    /** Name for a group with no caption. */
    label?: string;
    /** Only in the wide sidebar: a collapsed Sidebar leaves it out. For the person's own lists, such as projects, since Material's rail holds three to seven places. */
    secondary?: boolean;
    /** A small action on the caption's right, e.g. a ghost "+" button. */
    action?: Snippet;
    children: Snippet;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    title,
    href,
    onclick,
    active = false,
    label,
    secondary = false,
    action,
    children,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
  const uid = $props.id();
  const grouped = insideNav();
  const labelledby = $derived(
    [title && `${uid}-title`, rest["aria-labelledby"]]
      .filter(Boolean)
      .join(" ") || undefined,
  );
</script>

<svelte:element
  this={grouped ? "div" : "nav"}
  {...rest}
  bind:this={ref}
  class={["mica-nav-section", className]}
  class:secondary
  role={grouped ? "group" : undefined}
  aria-labelledby={labelledby}
  aria-label={title ? undefined : label}
  onclick={title ? undefined : onclick}
>
  {#if title}
    <div class="mica-nav-section-caption">
      {#if href !== undefined || onclick}
        <!-- svelte-ignore a11y_no_static_element_interactions -- a link or a button -->
        <svelte:element
          this={href === undefined ? "button" : "a"}
          type={href === undefined ? "button" : undefined}
          class="mica-nav-section-link mica-touch-target"
          class:active
          {href}
          {onclick}
          aria-current={active ? "page" : undefined}
        >
          <span id="{uid}-title">{title}</span>
          <Icon name="chevron-right" size="lg" />
        </svelte:element>
      {:else}
        <span id="{uid}-title">{title}</span>
      {/if}
      {#if action}{@render action()}{/if}
    </div>
  {/if}
  <ul>
    {@render children()}
  </ul>
</svelte:element>

<style>
  @layer mica {
    .mica-nav-section {
      display: flex;
      flex-direction: column;
    }
    /* Material's drawer section headline: title-small, on-surface-variant,
       lined up with the items' labels. */
    .mica-nav-section-caption {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: var(--mica-nav-caption-height);
      padding: 0 var(--mica-space-2) 0 var(--mica-space-4);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
    }
    /* As a link it takes a NavItem's round shape and states, its words
       still in line with the plain captions. */
    .mica-nav-section-link {
      display: flex;
      align-items: center;
      align-self: stretch;
      gap: var(--mica-space-1);
      min-width: 0;
      margin-left: calc(-1 * var(--mica-space-4));
      padding: 0 var(--mica-space-2) 0 var(--mica-space-4);
      border: 0;
      border-radius: var(--mica-shape-full);
      background: transparent;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .mica-nav-section-link > span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-nav-section-link.active {
      --ground: var(--mica-secondary-container);
      background: var(--ground);
      color: var(--mica-on-secondary-container);
      font-weight: var(--mica-weight-bold);
    }
    .mica-nav-section-link:hover {
      background: color-mix(
        in srgb,
        currentColor var(--mica-state-hover),
        var(--ground, transparent)
      );
    }
    .mica-nav-section-link:active {
      background: color-mix(
        in srgb,
        currentColor var(--mica-state-pressed),
        var(--ground, transparent)
      );
    }
    .mica-nav-section-link:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset));
    }
    :global(.mica-sidebar.collapsed)
      :is(.secondary, .mica-nav-section-caption) {
      display: none;
    }
    ul {
      display: flex;
      flex-direction: column;
      margin: 0;
      padding: 0;
      list-style: none;
    }
  }
</style>
