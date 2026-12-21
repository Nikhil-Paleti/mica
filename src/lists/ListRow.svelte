<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";
  import RowCore from "./RowCore.svelte";
  import RowOpen from "./RowOpen.svelte";

  type Props = Omit<
    HTMLLiAttributes,
    "class" | "children" | "onclick" | "onkeydown"
  > & {
    /** The row's main text. It becomes the link or button that opens the row. */
    children: Snippet;
    /** Opens the row as a link. */
    href?: string;
    /** Opens the row. With neither href nor onclick the row is static. */
    onclick?: (event: MouseEvent) => void;
    /** Keys pressed while the row's link or button has focus. */
    onkeydown?: (event: KeyboardEvent) => void;
    /**
     * The row the keyboard is on, or one of several picked: a soft accent
     * fill. It says nothing to screen readers about the row being open; that
     * is `current`. With `current` left out, a selected row still draws the
     * bar on the left, as it has since 0.4, so it looks the same; pass
     * `current={false}` for the fill alone.
     */
    selected?: boolean;
    /**
     * The row that is open now (in a side panel, or the page you're on):
     * a bar on the left and `aria-current`. Only `current` sets
     * `aria-current`; `selected` no longer does.
     */
    current?: boolean;
    /** Before the text: a checkbox, status icon or key. Controls here stay pressable. */
    leading?: Snippet;
    /** Right side: labels, dates, avatars, a menu. Controls here stay pressable. */
    end?: Snippet;
    /** A second, quieter line under the text. */
    description?: Snippet;
    /** Faded, e.g. a finished task in a list of open ones. */
    muted?: boolean;
    size?: "sm" | "md";
    /** Its id in a ListDrag, which makes it draggable there and comes back in `onmove`. */
    dragId?: string;
    /** Classes for the row element. Other attributes (`id`, `style`, `data-*`) pass through to it too. */
    class?: ClassValue;
    /** The row element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLLIElement | null;
  };

  let {
    children,
    href,
    onclick,
    onkeydown,
    selected = false,
    current,
    leading,
    end,
    description,
    muted = false,
    size = "md",
    dragId,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  /** The bar keeps today's look for a selected row; aria-current is `current` alone. */
  const bar = $derived(current ?? selected);
</script>

<RowCore
  {...rest}
  bind:ref
  data-drag-id={dragId}
  class={["mica-list-row", size, className]}
  {selected}
  current={bar}
  {muted}
  interactive={href !== undefined || !!onclick}
>
  {#if leading}<span class="mica-list-row-leading">
      {@render leading()}
    </span>{/if}
  <span class="mica-list-row-main">
    <RowOpen {href} {onclick} {onkeydown} current={current === true} {muted}>
      {@render children()}
    </RowOpen>
    {#if description}<span class="mica-list-row-description">
        {@render description()}
      </span>{/if}
  </span>
  {#if end}<span class="mica-list-row-end">{@render end()}</span>{/if}
</RowCore>

<style>
  @layer mica {
    /* Leading: a 24px icon, checkbox or avatar, on-surface-variant. */
    .mica-list-row-leading,
    .mica-list-row-end {
      position: relative;
      z-index: 1;
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--mica-space-2);
    }
    .mica-list-row-leading {
      color: var(--mica-on-surface-variant);
    }
    /* Trailing supporting text: label-small on-surface-variant. */
    .mica-list-row-end {
      margin-left: auto;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-small);
      letter-spacing: var(--mica-tracking-label-small);
    }
    .mica-list-row-main {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
      padding: var(--mica-space-2) 0;
    }
    /* A field in the row (renaming in place) keeps room for its focus ring. */
    /* prettier-ignore */
    .mica-list-row-main:global(:has(input, textarea, select, [contenteditable])) {
      padding: var(--mica-space-1) 0;
    }
    /* Supporting text: body-medium on-surface-variant. */
    .mica-list-row-description {
      overflow: hidden;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
