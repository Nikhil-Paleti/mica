<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLLiAttributes } from "svelte/elements";
  import ListRow from "./ListRow.svelte";
  import RowFold from "./RowFold.svelte";
  import { treeKey } from "./row";

  type Props = Omit<
    HTMLLiAttributes,
    "class" | "children" | "onclick" | "onkeydown" | "ontoggle"
  > & {
    /** The row's main text, as in ListRow. */
    children: Snippet;
    /** How deep the row sits: 0 for top level, 1 for its children, and so on. */
    depth?: number;
    /** Whether its children show. Leave out for a row with no children. Bindable. */
    expanded?: boolean;
    /** The fold button's name ("Sub-tasks of ENG-4"). */
    toggleLabel?: string;
    /** Left arrow on a row that is already folded: move focus to its parent. */
    onparent?: () => void;
    /** Called when the row folds or unfolds. */
    ontoggle?: (expanded: boolean) => void;
    href?: string;
    onclick?: (event: MouseEvent) => void;
    selected?: boolean;
    current?: boolean;
    leading?: Snippet;
    end?: Snippet;
    description?: Snippet;
    muted?: boolean;
    size?: "sm" | "md";
    /** Its id in a ListDrag, which makes it draggable there and comes back in `onmove`. */
    dragId?: string;
    class?: ClassValue;
    /** The row element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLLIElement | null;
  };

  let {
    children,
    depth = 0,
    expanded = $bindable(),
    toggleLabel = "Sub-items",
    onparent,
    ontoggle,
    leading,
    class: className,
    ref = $bindable(null),
    ...row
  }: Props = $props();

  function set(next: boolean) {
    expanded = next;
    ontoggle?.(next);
  }

  function onkeydown(event: KeyboardEvent) {
    treeKey(event, { expanded, depth, set, onparent });
  }
</script>

{#snippet lead()}
  <RowFold
    {expanded}
    label={toggleLabel}
    ontoggle={() => set(!expanded)}
    {onkeydown}
    tight
  />
  {@render leading?.()}
{/snippet}

<ListRow
  {...row}
  bind:ref
  class={["mica-tree-row", { "mica-tree-child": depth > 0 }, className]}
  style="--depth: {depth};{row.style ?? ''}"
  leading={lead}
  {onkeydown}
>
  {@render children()}
</ListRow>
