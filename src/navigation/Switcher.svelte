<script lang="ts" module>
  import type { Option } from "../utils/option";

  /**
   * One place to switch to: a workspace, an account, a team. `hint` is a
   * short muted value at the end of its row, such as a key ("ENG"); `icon`
   * draws its tile, which otherwise shows the label's first letter.
   */
  export interface SwitcherItem<T = string> extends Option<T> {
    /** The tile's color: a label hue or any CSS color. Default gray. */
    color?: string;
  }
  /** A line between groups of items. */
  export interface SwitcherSeparator {
    separator: true;
  }
</script>

<script lang="ts" generics="T extends string = string">
  import Icon from "../icons/Icon.svelte";
  import IconChip from "../icons/IconChip.svelte";
  import Menu, { type MenuItem } from "../overlays/Menu.svelte";

  interface Props {
    /** The places to switch between, in order. Separators split them into groups. */
    items: (SwitcherItem<T> | SwitcherSeparator)[];
    /** The current item's value. Bindable. */
    value?: T;
    /**
     * What is being switched, for screen readers ("Switch workspace"). It
     * names the menu and comes before the current item in the button's name.
     */
    label: string;
    /** A small title over the items in the menu ("Workspaces"). */
    heading?: string;
    /** Called with the new value when another item is picked. */
    onchange?: (value: T) => void;
    /** Whether the menu is open. Bindable. */
    open?: boolean;
    /** Called with the new state each time the menu opens or closes. */
    onopenchange?: (open: boolean) => void;
    class?: string;
  }

  let {
    items,
    value = $bindable(),
    label,
    heading,
    onchange,
    open = $bindable(false),
    onopenchange,
    class: className = "",
  }: Props = $props();

  const isItem = (
    item: SwitcherItem<T> | SwitcherSeparator,
  ): item is SwitcherItem<T> => !("separator" in item);

  const current = $derived(
    items.filter(isItem).find((item) => item.value === value),
  );

  function pick(item: SwitcherItem<T>) {
    if (item.value === value) return;
    value = item.value;
    onchange?.(item.value);
  }

  const menuItems: MenuItem[] = $derived([
    ...(heading ? [{ heading }] : []),
    ...items.map((item): MenuItem =>
      isItem(item)
        ? {
            label: item.label,
            hint: item.hint,
            chip: { icon: item.icon, color: item.color },
            disabled: item.disabled,
            radio: true,
            checked: item.value === value,
            onselect: () => pick(item),
          }
        : { separator: true },
    ),
  ]);
</script>

<Menu {label} items={menuItems} bind:open {onopenchange}>
  {#snippet trigger(props)}
    <button
      {...props}
      type="button"
      class="mica-switcher {className}"
      aria-label={current ? `${label}: ${current.label}` : label}
    >
      {#if current}
        <IconChip size="xs" icon={current.icon} color={current.color}>
          {current.label.trim().charAt(0).toUpperCase()}
        </IconChip>
        <span class="name">{current.label}</span>
      {:else}
        <span class="name"></span>
      {/if}
      <span class="chevron" aria-hidden="true">
        <Icon name="chevron-down" size="sm" />
      </span>
    </button>
  {/snippet}
</Menu>

<style>
  .mica-switcher {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    width: 100%;
    min-width: 0;
    height: var(--mica-row);
    padding: 0 var(--mica-space-2);
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: transparent;
    color: var(--mica-text);
    font: var(--mica-type-label);
    text-align: left;
    cursor: pointer;
    transition: background-color var(--mica-duration-fast) var(--mica-ease);
  }
  .mica-switcher:hover {
    background: var(--mica-hover);
  }
  .mica-switcher[aria-expanded="true"] {
    background: var(--mica-press);
  }
  .mica-switcher:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: -2px;
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .chevron {
    display: inline-flex;
    flex: none;
    color: var(--mica-text-3);
  }
</style>
