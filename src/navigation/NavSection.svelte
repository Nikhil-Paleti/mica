<!--
  A captioned group of NavItems. Inside a Sidebar it is a named group
  (role="group") within the Sidebar's one nav landmark. On its own it is a
  named nav landmark, so it never puts a nav inside a nav.
-->
<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { insideNav } from "./nav-context";

  interface Props extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "title"
  > {
    /** Small caption above the items, e.g. "Projects". Names the group. */
    title?: string;
    /** Name for a group with no caption. */
    label?: string;
    /** A small action on the caption's right, e.g. a ghost "+" button. */
    action?: Snippet;
    children: Snippet;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    title,
    label,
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
  role={grouped ? "group" : undefined}
  aria-labelledby={labelledby}
  aria-label={title ? undefined : label}
>
  {#if title}
    <div class="mica-nav-section-caption">
      <span id="{uid}-title">{title}</span>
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
      gap: 2px;
    }
    .mica-nav-section-caption {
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
  }
</style>
