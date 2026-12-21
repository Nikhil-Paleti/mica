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
                        size="xl"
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
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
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
      /* Material's one-line list item, 56px. */
      min-height: calc(var(--mica-space-12) + var(--mica-space-2));
      padding: var(--mica-space-2) var(--mica-space-6) var(--mica-space-2)
        var(--mica-space-4);
      border: 0;
      background: transparent;
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      text-align: left;
      cursor: pointer;
    }
    /* A Material list item: state layers of on-surface. */
    .mica-accordion-trigger:hover:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .mica-accordion-trigger:active:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-accordion-trigger:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-line-width-strong) - 1px);
    }
    .mica-accordion-trigger:disabled {
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .mica-accordion-trigger :global(.mica-accordion-chevron) {
      flex: none;
      color: var(--mica-on-surface-variant);
      transition: transform var(--mica-duration-short4)
        var(--mica-easing-standard);
    }
    .mica-accordion-trigger[data-state="open"]
      :global(.mica-accordion-chevron) {
      transform: rotate(180deg);
    }
    .mica-accordion-content {
      overflow: hidden;
    }
    .mica-accordion-inner {
      padding: 0 var(--mica-space-6) var(--mica-space-4) var(--mica-space-4);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
  }
</style>
