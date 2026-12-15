<script lang="ts" module>
  /** One section: its heading text is `label`, like every other item in mica. */
  export interface AccordionItem {
    /** Heading text. */
    label: string;
    /** Stable id: "shipping". */
    value: string;
    disabled?: boolean;
  }
</script>

<script lang="ts">
  import { Accordion } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { slide } from "svelte/transition";
  import { motionSafe } from "../utils/motion.svelte";
  import Icon from "../icons/Icon.svelte";

  /** The open and close slide, still while reduced motion is asked for. */
  const fold = motionSafe(slide);

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "content" | "onchange"
  > {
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
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  }

  let {
    items,
    content,
    multiple = false,
    open = $bindable([]),
    level = 3,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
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
        <div {...props} class="mica-accordion-item">
          <Accordion.Header {level}>
            {#snippet child({ props })}
              <div {...props} class="mica-accordion-header">
                <Accordion.Trigger id={titleId(item)}>
                  {#snippet child({ props })}
                    <button {...props} class="mica-accordion-trigger">
                      <span class="mica-accordion-title">{item.label}</span>
                      <Icon
                        name="chevron-down"
                        class="mica-accordion-chevron"
                      />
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
                  class="mica-accordion-content"
                  transition:fold={{ duration: 180 }}
                >
                  <div class="mica-accordion-inner">
                    {@render content(item)}
                  </div>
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
  <Accordion.Root
    {...rest as Accordion.RootProps}
    bind:ref
    type="multiple"
    value={open}
    onValueChange={set}
  >
    {#snippet child({ props })}
      <div {...props} class={["mica-accordion", className]}>
        {@render rows()}
      </div>
    {/snippet}
  </Accordion.Root>
{:else}
  <Accordion.Root
    {...rest as Accordion.RootProps}
    bind:ref
    type="single"
    value={open[0] ?? ""}
    onValueChange={(value) => set(value ? [value] : [])}
  >
    {#snippet child({ props })}
      <div {...props} class={["mica-accordion", className]}>
        {@render rows()}
      </div>
    {/snippet}
  </Accordion.Root>
{/if}

<style>
  @layer mica {
    .mica-accordion {
      display: grid;
      min-width: 0;
    }
    .mica-accordion-item {
      border-bottom: var(--mica-line-width) solid var(--mica-line);
    }
    .mica-accordion-header {
      display: flex;
      margin: 0;
      font: inherit;
    }
    .mica-accordion-trigger {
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
    .mica-accordion-trigger:hover:not(:disabled) .mica-accordion-title {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .mica-accordion-trigger:focus-visible {
      border-radius: var(--mica-radius-xs);
      outline: var(--mica-focus-outline);
      outline-offset: 2px;
    }
    .mica-accordion-trigger:disabled {
      color: var(--mica-text-disabled);
      cursor: not-allowed;
    }
    .mica-accordion-trigger :global(.mica-accordion-chevron) {
      color: var(--mica-text-3);
      transition: transform var(--mica-duration-base) var(--mica-ease);
    }
    .mica-accordion-trigger[data-state="open"]
      :global(.mica-accordion-chevron) {
      transform: rotate(180deg);
    }
    .mica-accordion-content {
      overflow: hidden;
    }
    .mica-accordion-inner {
      padding-bottom: var(--mica-space-4);
      color: var(--mica-text-2);
      font: var(--mica-type-body);
    }
  }
</style>
