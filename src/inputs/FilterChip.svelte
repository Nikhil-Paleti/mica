<script lang="ts" module>
  /** The words a FilterChip says of its own. Pass any of them in `labels`. */
  export interface FilterChipLabels {
    /** The chip's text while on, given the picked options' names and the filter's. */
    picked: (names: string[], label: string) => string;
    /** Name of the clear button, given the filter's name. */
    clear: (label: string) => string;
  }
</script>

<script lang="ts" generics="T, V extends T | T[] | undefined">
  import "../utils/menu.css";
  import "../utils/touch-target.css";
  import { mergeProps } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";
  import { MediaQuery } from "svelte/reactivity";
  import { breakpoints } from "../foundations/breakpoints";
  import Icon from "../icons/Icon.svelte";
  import Menu, { type MenuTriggerProps } from "../overlays/Menu.svelte";
  import Sheet from "../overlays/Sheet.svelte";
  import { withLabels } from "../utils/locale";
  import type { Option } from "../utils/option";

  type Props = Omit<
    HTMLButtonAttributes,
    "class" | "children" | "value" | "onchange"
  > & {
    /** What it filters by ("Status"): the chip's text while nothing is picked, and the menu's name. */
    label: string;
    /** What can be picked. A `hint` shows at the end of its row, e.g. how many match. */
    options: Option<T>[];
    /**
     * Draws the icon in front of each option, e.g. a status ring. Without it
     * an option's own `icon` shows, by name. Screen readers skip it.
     */
    icon?: Snippet<[Option<T>]>;
    /**
     * What is picked: an array to let several be, else one value, with
     * `undefined` for none. Bindable.
     */
    value: V;
    /** Called with the new value after a pick or a clear. */
    onchange?: (value: V) => void;
    /**
     * Below this screen width, in px, a sheet from the bottom takes the
     * menu's place. Default 640 (`breakpoints.sm`). Set it to the width where
     * the app's own phone layout starts.
     */
    sheetBelow?: number;
    /**
     * Its own words, for another language; each one left out stays English.
     * `picked`: (names, label) => the names, or `${label}: ${names.length}`
     * from three on; `clear`: (label) => `Clear ${label}`.
     */
    labels?: Partial<FilterChipLabels>;
    /** On the chip's outer element; other attributes go on the button that opens the menu. */
    class?: ClassValue;
    /** The button that opens the menu, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
  };

  let {
    label,
    options,
    icon,
    value = $bindable(),
    onchange,
    sheetBelow = breakpoints.sm,
    labels,
    disabled,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<FilterChipLabels>(
      {
        picked: (names, label) =>
          names.length > 2 ? `${label}: ${names.length}` : names.join(", "),
        clear: (label) => `Clear ${label}`,
      },
      labels,
    ),
  );

  const phone = $derived(new MediaQuery(`(width < ${sheetBelow}px)`, false));
  /** Whether the sheet is open; a menu keeps its own. */
  let open = $state(false);

  const several = $derived(Array.isArray(value));
  const values = $derived((several ? value : [value]) as T[]);
  /** The picked options' names, in the options' order. */
  const names = $derived(
    options.filter((o) => values.includes(o.value)).map((o) => o.label),
  );
  const on = $derived(names.length > 0);

  function set(next: T | T[] | undefined) {
    value = next as V;
    onchange?.(value);
  }

  function pick(option: T) {
    if (!several) set(option);
    else if (values.includes(option)) set(values.filter((v) => v !== option));
    else set([...values, option]);
  }

  function clear() {
    set(several ? [] : undefined);
    // The clear button goes away with the value.
    ref?.focus();
  }

  const hasIcons = $derived(!!icon || options.some((option) => option.icon));
  const items = $derived(
    options.map((option) => ({
      option,
      label: option.label,
      hint: option.hint,
      disabled: option.disabled,
      checked: values.includes(option.value),
      radio: !several,
      keepOpen: several,
      onselect: () => pick(option.value),
    })),
  );
</script>

{#snippet trigger(props: MenuTriggerProps)}
  <button
    type="button"
    aria-label={on ? `${label}: ${names.join(", ")}` : undefined}
    {...mergeProps(props, rest)}
    {disabled}
    bind:this={ref}
    class="mica-filter-chip-open mica-touch-target"
  >
    {#if on}<Icon name="check" size={18} />{/if}
    <span class="mica-filter-chip-text">
      {on ? words.picked(names, label) : label}
    </span>
    {#if !on}<Icon name="chevron-down" size={18} />{/if}
  </button>
{/snippet}

{#snippet lead({ option }: { option: Option<T> })}
  {#if icon}
    {@render icon(option)}
  {:else if option.icon}
    <Icon name={option.icon} size="lg" />
  {/if}
{/snippet}

<span class={["mica-filter-chip", { on }, className]}>
  {#if phone.current}
    {@render trigger({
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      onclick: () => (open = true),
    })}
    <Sheet
      bind:open
      bottom
      fullscreenBelow={sheetBelow}
      title={label}
      padded={false}
    >
      <div class="mica-filter-chip-options" role="group" aria-label={label}>
        {#each items as item, index (index)}
          <button
            type="button"
            class="mica-filter-chip-option mica-menu-row"
            class:selected={item.checked}
            aria-pressed={item.checked}
            disabled={item.disabled}
            onclick={() => {
              item.onselect();
              open = item.keepOpen;
            }}
          >
            <Icon name="check" size="lg" />
            {#if hasIcons}
              <span class="mica-menu-icon" aria-hidden="true">
                {@render lead(item)}
              </span>
            {/if}
            <span class="mica-filter-chip-text">{item.label}</span>
            {#if item.hint}<span class="mica-filter-chip-hint">
                {item.hint}
              </span>{/if}
          </button>
        {/each}
      </div>
    </Sheet>
  {:else}
    <Menu {label} {items} {trigger} icon={hasIcons ? lead : undefined} />
  {/if}
  {#if on}
    <button
      type="button"
      class="mica-filter-chip-clear mica-touch-target"
      aria-label={words.clear(label)}
      {disabled}
      onclick={clear}
    >
      <Icon name="close" size={18} />
    </button>
  {/if}
</span>

<style>
  @layer mica {
    /* Material 3's filter chip: 32 high, label-large, 18px icons 4 from the
       text and 8 from the edge. Off, an outline with 12px corners; on, fully
       round in secondary-container; pressed, 8px corners. */
    .mica-filter-chip {
      --chip-container: transparent;
      --chip-label: var(--mica-on-surface-variant);
      --chip-outline: var(--mica-outline-variant);
      display: inline-flex;
      flex: none;
      align-items: center;
      max-width: 100%;
      height: var(--mica-control-sm);
      border: var(--mica-line-width) solid var(--chip-outline);
      border-radius: var(--mica-shape-medium);
      background: var(--chip-container);
      color: var(--chip-label);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        border-radius var(--mica-duration-short4) var(--mica-easing-standard);
    }
    /* Wide enough for its two buttons to be 48px targets. */
    .on {
      --chip-container: var(--mica-secondary-container);
      --chip-label: var(--mica-on-secondary-container);
      --chip-outline: transparent;
      min-width: calc(2 * var(--mica-control-lg) - var(--mica-space-2));
      border-radius: calc(var(--mica-control-sm) / 2);
    }
    .mica-filter-chip:has(:global(.mica-filter-chip-open:enabled:hover)) {
      background: color-mix(
        in srgb,
        var(--chip-label) var(--mica-state-hover),
        var(--chip-container)
      );
    }
    .mica-filter-chip:has(:global(.mica-filter-chip-open:enabled:active)) {
      border-radius: var(--mica-shape-small);
      background: color-mix(
        in srgb,
        var(--chip-label) var(--mica-state-pressed),
        var(--chip-container)
      );
    }
    .mica-filter-chip:has(:global(.mica-filter-chip-open:focus-visible)) {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-filter-chip:has(:global(.mica-filter-chip-open:disabled)) {
      --chip-label: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      --chip-outline: color-mix(
        in srgb,
        var(--mica-on-surface) 10%,
        transparent
      );
    }
    .on:has(:global(.mica-filter-chip-open:disabled)) {
      --chip-container: color-mix(
        in srgb,
        var(--mica-on-surface) 10%,
        transparent
      );
      --chip-outline: transparent;
    }
    .mica-filter-chip-open,
    .mica-filter-chip-clear {
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
      outline: none;
      cursor: pointer;
    }
    .mica-filter-chip-open:disabled,
    .mica-filter-chip-clear:disabled {
      cursor: not-allowed;
    }
    /* Over the chip's border, so the menu lines up with the chip's edge. */
    .mica-filter-chip-open {
      display: inline-flex;
      flex: 1;
      align-items: center;
      gap: var(--mica-space-1);
      min-width: 0;
      height: var(--mica-control-sm);
      margin: 0 calc(-1 * var(--mica-line-width));
      padding: 0 var(--mica-space-2) 0 var(--mica-space-4);
    }
    .on .mica-filter-chip-open {
      margin-right: 0;
      padding: 0 0 0 var(--mica-space-2);
    }
    .mica-filter-chip-text {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* A 24px circle around the icon, which stays 4 from the text and 8 from
       the edge. */
    .mica-filter-chip-clear {
      display: grid;
      flex: none;
      place-items: center;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      margin: 0 calc(5px - var(--mica-line-width)) 0 1px;
      padding: 0;
      border-radius: 50%;
    }
    .mica-filter-chip-clear:enabled:hover {
      background: color-mix(
        in srgb,
        currentColor var(--mica-state-hover),
        transparent
      );
    }
    .mica-filter-chip-clear:enabled:active {
      background: color-mix(
        in srgb,
        currentColor var(--mica-state-pressed),
        transparent
      );
    }
    .mica-filter-chip-clear:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset) - 1px);
    }
    /* In the sheet: the menu's rows at a list's size, the check under the
       title. */
    .mica-filter-chip-options {
      display: grid;
      gap: 2px;
      padding: 0 var(--mica-space-3) var(--mica-space-4);
    }
    .mica-filter-chip-option {
      height: var(--mica-list-item);
      border: 0;
      cursor: pointer;
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      text-align: left;
    }
    .mica-filter-chip-option:not(.selected) > :global(.mica-icon) {
      visibility: hidden;
    }
    .mica-filter-chip-option:disabled {
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .mica-filter-chip-option:enabled:hover {
      background: color-mix(
        in srgb,
        var(--item-label) var(--mica-state-hover),
        var(--item-container)
      );
    }
    .mica-filter-chip-option:enabled:active {
      background: color-mix(
        in srgb,
        var(--item-label) var(--mica-state-pressed),
        var(--item-container)
      );
    }
    .mica-filter-chip-option:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: calc(-1 * var(--mica-focus-offset) - 1px);
    }
    .mica-filter-chip-hint {
      margin-left: auto;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-large);
      font-variant-numeric: tabular-nums;
    }
    .selected .mica-filter-chip-hint {
      color: inherit;
    }
    /* On touch the clear button takes 48px: 4 past the chip's edge, half the gap to the
       next one, and the rest over the text's end. */
    @media (pointer: coarse) {
      .mica-filter-chip .mica-filter-chip-clear::before {
        right: -9px;
        left: auto;
        width: var(--mica-control-lg);
      }
    }
  }
</style>
