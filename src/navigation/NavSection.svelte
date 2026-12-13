<!--
  A captioned group of NavItems. Inside a Sidebar it is a named group
  (role="group") within the Sidebar's one nav landmark. On its own it is a
  named nav landmark, so it never puts a nav inside a nav.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import { insideNav } from "./nav-context";

  interface Props {
    /** Small caption above the items, e.g. "Projects". Names the group. */
    title?: string;
    /** Name for a group with no caption. */
    label?: string;
    /** A small action on the caption's right, e.g. a ghost "+" button. */
    action?: Snippet;
    children: Snippet;
    class?: string;
  }

  let {
    title,
    label,
    action,
    children,
    class: className = "",
  }: Props = $props();
  const uid = $props.id();
  const grouped = insideNav();
</script>

<svelte:element
  this={grouped ? "div" : "nav"}
  class="mica-nav-section {className}"
  role={grouped ? "group" : undefined}
  aria-labelledby={title ? `${uid}-title` : undefined}
  aria-label={title ? undefined : label}
>
  {#if title}
    <div class="caption">
      <span id="{uid}-title">{title}</span>
      {#if action}{@render action()}{/if}
    </div>
  {/if}
  <ul>
    {@render children()}
  </ul>
</svelte:element>

<style>
  .mica-nav-section {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 24px;
    padding: 0 var(--mica-space-1) 0 10px;
    color: var(--mica-text-3);
    font: var(--mica-type-caption);
    font-weight: var(--mica-weight-semibold);
  }
  ul {
    display: flex;
    flex-direction: column;
    gap: 1px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
