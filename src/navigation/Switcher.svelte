<script lang="ts" module>
  import type { IconName } from "../icons/icons";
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
  /** A command at the bottom of the menu, such as "New workspace". */
  export interface SwitcherAction {
    label: string;
    /** An icon on a gray tile before the label, so it lines up with the items. */
    icon?: IconName;
    /** Its shortcut as key caps, as on a Menu item. Display only. */
    keys?: string | string[] | string[][];
    onselect: () => void;
  }
  /** The words a Switcher says of its own. Pass any of them in `labels`. */
  export interface SwitcherLabels {
    /** On the button when no item is current, e.g. when there are none yet. */
    empty: string;
  }
</script>

<script lang="ts" generics="T extends string = string">
  import { mergeProps } from "bits-ui";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";
  import IconChip from "../icons/IconChip.svelte";
  import Menu, { type MenuItem } from "../overlays/Menu.svelte";
  import { withLabels } from "../utils/locale";

  interface Props extends Omit<
    HTMLButtonAttributes,
    "class" | "children" | "value" | "onchange"
  > {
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
    /**
     * Commands after the items, below a line: "New workspace", "Manage
     * workspaces". With no items, the menu holds only these.
     */
    actions?: SwitcherAction[];
    /**
     * Its own words, for another language; each one left out stays English.
     * `empty`: "None yet".
     */
    labels?: Partial<SwitcherLabels>;
    /** Called with the new value when another item is picked. */
    onchange?: (value: T) => void;
    /**
     * block (default): fills its width, for the top of a Sidebar. title:
     * as wide as its text, in heading type, for an app or page header, such
     * as on a phone where the sidebar is hidden.
     */
    variant?: "block" | "title";
    /** Whether the menu is open. Bindable. */
    open?: boolean;
    /** Called with the new state each time the menu opens or closes. */
    onopenchange?: (open: boolean) => void;
    /** The button that opens the menu, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
    class?: ClassValue;
  }

  let {
    items,
    value = $bindable(),
    label,
    heading,
    actions = [],
    labels,
    variant = "block",
    onchange,
    open = $bindable(false),
    onopenchange,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const words = $derived(withLabels({ empty: "None yet" }, labels));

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

  const hasItems = $derived(items.some(isItem));

  const menuItems: MenuItem[] = $derived([
    ...(heading && hasItems ? [{ heading }] : []),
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
    ...(hasItems && actions.length ? [{ separator: true as const }] : []),
    ...actions.map((action): MenuItem => ({
      label: action.label,
      keys: action.keys,
      chip: action.icon ? { icon: action.icon } : undefined,
      onselect: action.onselect,
    })),
  ]);
</script>

<Menu {label} items={menuItems} bind:open {onopenchange}>
  {#snippet trigger(props)}
    <button
      {...mergeProps(rest, props, { id: rest.id })}
      bind:this={ref}
      type="button"
      class={["mica-switcher", variant, className]}
      aria-label="{label}: {current?.label ?? words.empty}"
    >
      {#if current}
        <IconChip size="xs" icon={current.icon} color={current.color}>
          {current.label.trim().charAt(0).toUpperCase()}
        </IconChip>
        <span class="mica-switcher-name">{current.label}</span>
      {:else}
        <span class="mica-switcher-placeholder" aria-hidden="true"></span>
        <span class="mica-switcher-name empty">{words.empty}</span>
      {/if}
      <span class="mica-switcher-chevron" aria-hidden="true">
        <Icon name="chevron-down" size="xl" />
      </span>
    </button>
  {/snippet}
</Menu>

<style>
  @layer mica {
    /* The menu's anchor. block: a 56-high, full-round row like the
       sidebar's items, label-large. title: a top app bar title, title-large.
       The menu itself is a Menu: Material's menu. */
    .mica-switcher {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      width: 100%;
      min-width: 0;
      height: var(--mica-nav-item-height);
      padding: 0 var(--mica-space-3) 0 var(--mica-space-4);
      border: 0;
      border-radius: var(--mica-shape-full);
      background: transparent;
      color: var(--mica-on-surface);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      text-align: left;
      cursor: pointer;
      transition: background-color var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .title {
      width: auto;
      max-width: 100%;
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-2) 0 var(--mica-space-3);
      font: var(--mica-type-title-large);
      letter-spacing: var(--mica-tracking-title-large);
    }
    .mica-switcher:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .mica-switcher:active,
    .mica-switcher[aria-expanded="true"] {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-switcher:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset));
    }
    .mica-switcher-name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .empty {
      color: var(--mica-on-surface-variant);
      font-weight: var(--mica-weight-regular);
    }
    .mica-switcher-placeholder {
      flex: none;
      width: var(--mica-tile-xs);
      height: var(--mica-tile-xs);
      border: var(--mica-line-width) dashed var(--mica-outline);
      border-radius: var(--mica-shape-extra-small);
    }
    .mica-switcher-chevron {
      display: inline-flex;
      flex: none;
      color: var(--mica-on-surface-variant);
    }
  }
</style>
