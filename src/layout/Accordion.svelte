<script lang="ts" module>
  type Named =
    | {
        label: string;
        /** @deprecated Use `label`; `title` goes in 0.14. */
        title?: string;
      }
    | {
        /** @deprecated Use `label`; `title` goes in 0.14. */
        title: string;
        label?: string;
      };

  /** One section: its heading text is `label`, like every other item in mica. */
  export type AccordionItem = Named & {
    /** Stable id: "shipping". */
    value: string;
    disabled?: boolean;
  };

  /** The item's heading text: `label`, or the older `title`. */
  function itemLabel(item: AccordionItem): string {
    return item.label ?? item.title ?? "";
  }
</script>

<script lang="ts">
  import { Accordion } from "bits-ui";
  import type { Snippet } from "svelte";
  import { slide } from "svelte/transition";
  import { motionSafe } from "../utils/motion.svelte";
  import Icon from "../icons/Icon.svelte";

  /** The open and close slide, still while reduced motion is asked for. */
  const fold = motionSafe(slide);

  interface Props {
    items: AccordionItem[];
    /** The body of an open item. */
    content: Snippet<[AccordionItem]>;
    /** Let several items be open at once (default: one at a time). */
    multiple?: boolean;
    /** Values of the open items. Bindable. */
    open?: string[];
    /** Heading level of the item titles, to fit the page's outline. */
    level?: 2 | 3 | 4 | 5 | 6;
    onchange?: (open: string[]) => void;
    class?: string;
  }

  let {
    items,
    content,
    multiple = false,
    open = $bindable([]),
    level = 3,
    onchange,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
  const titleId = (item: AccordionItem) => `${uid}-${item.value}`;

  function set(next: string[]) {
    open = next;
    onchange?.(next);
  }
</script>

{#snippet rows()}
  {#each items as item (item.value)}
    <Accordion.Item value={item.value} disabled={item.disabled}>
      {#snippet child({ props })}
        <div {...props} class="item">
          <Accordion.Header {level}>
            {#snippet child({ props })}
              <div {...props} class="header">
                <Accordion.Trigger id={titleId(item)}>
                  {#snippet child({ props })}
                    <button {...props} class="trigger">
                      <span class="title">{itemLabel(item)}</span>
                      <Icon name="chevron-down" class="chevron" />
                    </button>
                  {/snippet}
                </Accordion.Trigger>
              </div>
            {/snippet}
          </Accordion.Header>
          <Accordion.Content forceMount>
            {#snippet child({ props, open: shown })}
              {#if shown}
                <div
                  {...props}
                  role="region"
                  aria-labelledby={titleId(item)}
                  class="content"
                  transition:fold={{ duration: 180 }}
                >
                  <div class="inner">{@render content(item)}</div>
                </div>
              {/if}
            {/snippet}
          </Accordion.Content>
        </div>
      {/snippet}
    </Accordion.Item>
  {/each}
{/snippet}

{#if multiple}
  <Accordion.Root type="multiple" value={open} onValueChange={set}>
    {#snippet child({ props })}
      <div {...props} class="mica-accordion accordion {className}">
        {@render rows()}
      </div>
    {/snippet}
  </Accordion.Root>
{:else}
  <Accordion.Root
    type="single"
    value={open[0] ?? ""}
    onValueChange={(value) => set(value ? [value] : [])}
  >
    {#snippet child({ props })}
      <div {...props} class="mica-accordion accordion {className}">
        {@render rows()}
      </div>
    {/snippet}
  </Accordion.Root>
{/if}

<style>
  .accordion {
    display: grid;
    min-width: 0;
  }
  .item {
    border-bottom: var(--mica-line-width) solid var(--mica-line);
  }
  .header {
    display: flex;
    margin: 0;
    font: inherit;
  }
  .trigger {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    gap: var(--mica-space-3);
    min-height: 48px;
    padding: var(--mica-space-3) 0;
    border: 0;
    background: transparent;
    color: var(--mica-text);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-md);
    text-align: left;
    cursor: pointer;
  }
  .trigger:hover:not(:disabled) .title {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .trigger:focus-visible {
    border-radius: var(--mica-radius-xs);
    outline: var(--mica-focus-outline);
    outline-offset: 2px;
  }
  .trigger:disabled {
    color: var(--mica-text-disabled);
    cursor: not-allowed;
  }
  .trigger :global(.chevron) {
    color: var(--mica-text-3);
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
  .trigger[data-state="open"] :global(.chevron) {
    transform: rotate(180deg);
  }
  .content {
    overflow: hidden;
  }
  .inner {
    padding-bottom: var(--mica-space-4);
    color: var(--mica-text-2);
    font: var(--mica-type-body);
  }
</style>
