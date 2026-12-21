<script lang="ts">
  import { Collapsible } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { slide } from "svelte/transition";
  import { motionSafe } from "../utils/motion.svelte";
  import Icon from "../icons/Icon.svelte";
  import { formatNumber } from "../utils/locale";
  import { listDrag } from "./drag-context";

  type Props = Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "title"
  > & {
    /** The group's name: "In progress", "Today". Leave it out for rows with no header. */
    title?: string;
    /** The group's key in a ListDrag, passed back in its `onmove`: "todo". A row dropped on its header moves into it. */
    key?: string;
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
    /** Language the count is written in ("de": 1.234). */
    locale?: string;
    class?: ClassValue;
    /** The group's element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
  };

  let {
    title,
    key,
    count,
    icon,
    actions,
    children,
    collapsible = true,
    collapsed = $bindable(false),
    sticky = false,
    locale,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const fold = motionSafe(slide);

  const uid = $props.id();
  const drag = listDrag();
</script>

{#snippet heading()}
  {#if icon}<span class="mica-list-group-icon" aria-hidden="true">
      {@render icon()}
    </span>{/if}
  <span id="{uid}-title" class="mica-list-group-title">{title}</span>
  {#if count !== undefined}<span class="mica-list-group-count">
      {formatNumber(count, locale)}
    </span>{/if}
{/snippet}

<Collapsible.Root
  {...rest}
  id={rest.id ?? undefined}
  bind:open={
    () => title === undefined || !collapsed, (open) => (collapsed = !open)
  }
  disabled={!collapsible || title === undefined}
>
  {#snippet child({ props })}
    <section
      {...props}
      bind:this={ref}
      class={["mica-list-group", className]}
      aria-labelledby={title === undefined
        ? rest["aria-labelledby"]
        : `${uid}-title ${rest["aria-labelledby"] ?? ""}`.trim()}
    >
      {#if title !== undefined}<header
          class="mica-list-group-head"
          class:sticky
          class:drop={!!drag && key !== undefined && drag.over === key}
          data-drop-group={drag ? key : undefined}
        >
          {#if collapsible}
            <Collapsible.Trigger>
              {#snippet child({ props })}
                <button {...props} class="mica-list-group-toggle">
                  <Icon
                    name="chevron-down"
                    size={12}
                    class="mica-list-group-chevron"
                  />
                  {@render heading()}
                </button>
              {/snippet}
            </Collapsible.Trigger>
          {:else}
            <span class="mica-list-group-toggle static">
              {@render heading()}
            </span>
          {/if}
          {#if actions}<span class="mica-list-group-actions">
              {@render actions()}
            </span>{/if}
        </header>{/if}
      <Collapsible.Content forceMount>
        {#snippet child({ props, open })}
          {#if open}
            <ul
              {...props}
              class="mica-list-group-rows"
              transition:fold={{ duration: 160 }}
              {@attach drag?.rows(key)}
            >
              {@render children()}
            </ul>
          {/if}
        {/snippet}
      </Collapsible.Content>
    </section>
  {/snippet}
</Collapsible.Root>

<style>
  @layer mica {
    .mica-list-group-head {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      height: var(--mica-row-sm);
      padding: 0 var(--mica-space-3) 0 var(--mica-space-2);
      border-bottom: var(--mica-line-width) solid var(--mica-line);
      background: var(--mica-bg-subtle);
    }
    /* A row dragged in a ListDrag over this header goes into the group. */
    .drop {
      background: var(--mica-accent-soft);
      box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-accent);
    }
    /* Below a ListColumns header when there is one. */
    .sticky {
      position: sticky;
      top: var(--mica-list-sticky-top, 0);
      z-index: 2;
    }
    .mica-list-group-toggle {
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
    .mica-list-group-toggle.static {
      cursor: default;
    }
    button.mica-list-group-toggle:hover {
      background: var(--mica-hover);
    }
    .mica-list-group-toggle:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    .mica-list-group-toggle :global(.mica-list-group-chevron) {
      color: var(--mica-text-3);
      transition: transform var(--mica-duration-fast) var(--mica-ease);
    }
    .mica-list-group-toggle[aria-expanded="false"]
      :global(.mica-list-group-chevron) {
      transform: rotate(-90deg);
    }
    .mica-list-group-icon {
      display: inline-flex;
      flex: none;
    }
    .mica-list-group-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-list-group-count {
      color: var(--mica-text-3);
      font-weight: var(--mica-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    .mica-list-group-actions {
      display: flex;
      flex: none;
      gap: var(--mica-space-1);
    }
    .mica-list-group-rows {
      margin: 0;
      padding: 0;
      list-style: none;
    }
  }
</style>
