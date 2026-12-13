<script lang="ts">
  import { Collapsible } from "bits-ui";
  import type { Snippet } from "svelte";
  import { slide } from "svelte/transition";

  interface Props {
    /** The group's name: "In progress", "Today". */
    title: string;
    /** A number after the title, usually the row count. */
    count?: number;
    /** Leading icon in the header, e.g. a status icon. */
    icon?: Snippet;
    /** Small actions on the header's right, e.g. a ghost "+" that adds to this group. */
    actions?: Snippet;
    /** ListRows. */
    children: Snippet;
    /** Lets the header fold the group away (default). */
    collapsible?: boolean;
    /** Bindable. */
    collapsed?: boolean;
    /** Header stays at the top while its rows scroll. */
    sticky?: boolean;
    class?: string;
  }

  let {
    title,
    count,
    icon,
    actions,
    children,
    collapsible = true,
    collapsed = $bindable(false),
    sticky = false,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
</script>

{#snippet heading()}
  {#if icon}<span class="icon" aria-hidden="true">
      {@render icon()}
    </span>{/if}
  <span id="{uid}-title" class="title">{title}</span>
  {#if count !== undefined}<span class="count">{count}</span>{/if}
{/snippet}

<Collapsible.Root
  bind:open={() => !collapsed, (open) => (collapsed = !open)}
  disabled={!collapsible}
>
  {#snippet child({ props })}
    <section
      {...props}
      class="mica-list-group list-group {className}"
      aria-labelledby="{uid}-title"
    >
      <header class="head" class:sticky>
        {#if collapsible}
          <Collapsible.Trigger>
            {#snippet child({ props })}
              <button {...props} class="toggle">
                <svg
                  class="chevron"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="m3 4.5 3 3 3-3" />
                </svg>
                {@render heading()}
              </button>
            {/snippet}
          </Collapsible.Trigger>
        {:else}
          <span class="toggle static">{@render heading()}</span>
        {/if}
        {#if actions}<span class="actions">{@render actions()}</span>{/if}
      </header>
      <Collapsible.Content forceMount>
        {#snippet child({ props, open })}
          {#if open}
            <ul {...props} class="rows" transition:slide={{ duration: 160 }}>
              {@render children()}
            </ul>
          {/if}
        {/snippet}
      </Collapsible.Content>
    </section>
  {/snippet}
</Collapsible.Root>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    height: var(--mica-row-sm);
    padding: 0 var(--mica-space-3) 0 var(--mica-space-2);
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    background: var(--mica-bg-subtle);
  }
  /* Below a ListColumns header when there is one. */
  .sticky {
    position: sticky;
    top: var(--mica-list-sticky-top, var(--list-sticky-top, 0));
    z-index: 2;
  }
  .toggle {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
    height: 26px;
    padding: 0 var(--mica-space-2);
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: none;
    color: var(--mica-text);
    font: var(--mica-type-label);
    text-align: left;
    cursor: pointer;
  }
  .toggle.static {
    cursor: default;
  }
  button.toggle:hover {
    background: var(--mica-hover);
  }
  .toggle:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
  .chevron {
    flex: none;
    color: var(--mica-text-3);
    transition: transform var(--mica-duration-fast) var(--mica-ease);
  }
  [aria-expanded="false"] .chevron {
    transform: rotate(-90deg);
  }
  .icon {
    display: inline-flex;
    flex: none;
  }
  .title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    color: var(--mica-text-3);
    font-weight: var(--mica-weight-regular);
    font-variant-numeric: tabular-nums;
  }
  .actions {
    display: flex;
    flex: none;
    gap: var(--mica-space-1);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
