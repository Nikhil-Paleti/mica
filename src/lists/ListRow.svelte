<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";
  import RowCore from "./RowCore.svelte";
  import RowOpen from "./RowOpen.svelte";

  type Props = Omit<
    HTMLLiAttributes,
    "class" | "children" | "onclick" | "onkeydown"
  > & {
    /**
     * The row's main text. It becomes the link or button that opens the row.
     * In a row that doesn't open it can be `quiet` fields: with one, a press
     * anywhere on the row goes to that field.
     */
    children: Snippet;
    /** Opens the row as a link. */
    href?: string;
    /** Opens the row. With no href, onclick or trigger the row is static. */
    onclick?: (event: MouseEvent) => void;
    /**
     * Makes the row open a Menu or a Popover: the props its `trigger` snippet
     * gives, which go on the row's button.
     */
    trigger?: Record<string, unknown>;
    /** Keys pressed while the row's link or button has focus. */
    onkeydown?: (event: KeyboardEvent) => void;
    /**
     * The row the keyboard is on, or one of several picked: a soft accent
     * fill. It says nothing to screen readers about the row being open; that
     * is `current`.
     */
    selected?: boolean;
    /**
     * The row that is open now (in a side panel, or the page you're on):
     * the same fill, and `aria-current`.
     */
    current?: boolean;
    /** Before the text: a checkbox, status icon or key. Controls here stay pressable. */
    leading?: Snippet;
    /** Right side: labels, dates, avatars, a menu. Controls here stay pressable. */
    end?: Snippet;
    /**
     * A second, quieter line under the text. It can hold small text actions,
     * each a `ghost` Button at `sm`, which stay pressable.
     */
    description?: Snippet;
    /** Faded, e.g. a finished task in a list of open ones, or a value that isn't set. */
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
    trigger,
    onkeydown,
    selected = false,
    current = false,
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
</script>

<RowCore
  {...rest}
  bind:ref
  data-drag-id={dragId}
  class={["mica-list-row", size, className]}
  {selected}
  {current}
  {muted}
  interactive={href !== undefined || !!onclick || !!trigger}
>
  {#if leading}<span class="mica-list-row-leading">
      {@render leading()}
    </span>{/if}
  <span class="mica-list-row-main">
    <RowOpen {href} {onclick} {trigger} {onkeydown} {current} {muted}>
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
    /* Leading and trailing: a 20px icon, checkbox or avatar,
       on-surface-variant; an Icon left at its default size takes the 20. */
    .mica-list-row-leading,
    .mica-list-row-end {
      --mica-icon-md: var(--mica-icon-lg);
      position: relative;
      z-index: 1;
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--mica-space-2);
    }
    .mica-list-row-leading {
      color: var(--row-quiet, var(--mica-on-surface-variant));
    }
    /* Icons are no controls: a press on them goes to the row. */
    :is(.mica-list-row-leading, .mica-list-row-end):not(
      :has(> :global(:not(svg)))
    ) {
      pointer-events: none;
    }
    /* It stands in for the icon of a quiet DateField, which turns with a past date. */
    .mica-list-row-leading:has(
      + .mica-list-row-main :global(.mica-field-box.quiet.past)
    ) {
      color: var(--mica-error);
    }
    /* Trailing supporting text: label-small on-surface-variant. */
    .mica-list-row-end {
      margin-left: auto;
      color: var(--row-quiet, var(--mica-on-surface-variant));
      font: var(--mica-type-label-small);
      letter-spacing: var(--mica-tracking-label-small);
    }
    .mica-list-row-main {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
      padding: var(--row-space) 0;
    }
    /* A field in the row (renaming in place) keeps room for its focus ring. */
    /* prettier-ignore */
    .mica-list-row-main:global(:has(input, textarea, select, [contenteditable], .mica-field-box)) {
      padding: var(--mica-space-1) 0;
    }
    /* Supporting text: body-medium on-surface-variant. */
    .mica-list-row-description {
      overflow: hidden;
      color: var(--row-quiet, var(--mica-on-surface-variant));
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* Text actions there: pressed on their own, in line with the text above. */
    .mica-list-row-description:has(> :global(.mica-button.ghost)) {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      column-gap: var(--mica-space-6);
      overflow: visible;
    }
    .mica-list-row-description > :global(.mica-button.ghost) {
      position: relative;
      z-index: 1;
      margin: 0 calc(-1 * var(--mica-space-3));
      /* The ring stays inside, clear of the row's icon. */
      outline-offset: calc(
        -1 * var(--mica-focus-offset) - var(--mica-line-width)
      );
    }
  }
</style>
