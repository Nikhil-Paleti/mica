<script lang="ts" module>
  import type { IconName } from "../icons/icons";

  export interface MenuAction {
    label: string;
    /**
     * Its shortcut, drawn as key caps on the right: ["⌘", "L"]. A list of
     * lists is a sequence, drawn "N then P": [["N"], ["P"]]. Display only:
     * the app owns the shortcut.
     */
    keys?: string | string[] | string[][];
    /**
     * A muted value at the end of the row, before its shortcut: what the
     * item changes or a count ("−2h", "3 open"). Same as a CommandPalette
     * row's `hint`.
     */
    hint?: string;
    /**
     * A small tile in front of the label, as an `IconChip` at `xs`: for a
     * workspace, a person or a category. `icon` draws an icon; without one
     * the tile shows `text`, or the label's first letter. `color` is a label
     * hue or any CSS color (default gray).
     */
    chip?: MenuChip;
    /**
     * Makes the item checkable: a tick shows when true (`menuitemcheckbox`).
     * The app flips it in `onselect`.
     */
    checked?: boolean;
    /** With `checked`: one of a set where only one is on (`menuitemradio`), drawn with a dot. */
    radio?: boolean;
    /** Keep the menu open after this item runs, e.g. to tick several. */
    keepOpen?: boolean;
    danger?: boolean;
    disabled?: boolean;
    onselect: () => void;
  }
  /** The tile in front of a Menu item's label. */
  export interface MenuChip {
    icon?: IconName;
    color?: string;
    text?: string;
  }
  export interface MenuSeparator {
    separator: true;
  }
  /**
   * A small title over the items after it, up to the next heading or
   * separator. Those items become one named group for screen readers.
   */
  export interface MenuHeading {
    heading: string;
  }
  export type MenuItem = MenuAction | MenuSeparator | MenuHeading;
  /**
   * Props to spread onto the trigger: a native button or mica's `Button`.
   * They come from Bits UI's menu trigger (ids, ARIA, handlers).
   */
  export type MenuTriggerProps = Record<string, unknown>;

  /** The words a Menu says of its own. Pass any of them in `labels`. */
  export interface MenuLabels {
    /** How a sequence shortcut is said, given its steps (["N", "P"]). */
    sequence: (steps: string[]) => string;
    /** Shown between the caps of a sequence. */
    then: string;
  }
</script>

<script lang="ts">
  import { reportOpen } from "../utils/open.svelte";
  import { ContextMenu, DropdownMenu } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { keepKey, themeHere } from "../utils/floating";
  import Kbd from "../display/Kbd.svelte";
  import Icon from "../icons/Icon.svelte";
  import IconChip from "../icons/IconChip.svelte";
  import { withLabels } from "../utils/locale";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children"
  > {
    items: MenuItem[];
    /** Name of the menu, for screen readers ("Issue actions"). */
    label: string;
    /** Line the menu up with the trigger's left (start) or right (end) edge. */
    align?: "start" | "end";
    /**
     * "click" (default): the trigger is a button that opens the menu below it.
     * "context": the trigger is any element (a row, a card) and the menu
     * opens where it is right-clicked, held on a touch screen (700ms), or
     * given the context-menu key or Shift+F10 while focused. Keep the same
     * actions reachable another way, since a held press is invisible.
     */
    opensOn?: "click" | "context";
    /**
     * What opens the menu. Spread the props onto it:
     * `{#snippet trigger(props)}<button {...props}>…</button>{/snippet}`
     */
    trigger: Snippet<[MenuTriggerProps]>;
    /**
     * Whether the menu is open. Bindable: `bind:open` follows it, and
     * setting it opens or closes the menu from the app.
     */
    open?: boolean;
    /** Called with the new state each time the menu opens or closes. */
    onopenchange?: (open: boolean) => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `sequence`: (steps) => `Shortcut: ${steps.join(" then ")}`; `then`:
     * "then".
     */
    labels?: Partial<MenuLabels>;
    class?: ClassValue;
    /** The floating panel while it is open (null while closed): `bind:ref`. */
    ref?: HTMLDivElement | null;
  }

  let {
    open = $bindable(false),
    onopenchange,
    items,
    label,
    align = "start",
    opensOn = "click",
    trigger,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<MenuLabels>(
      {
        sequence: (steps) => `Shortcut: ${steps.join(" then ")}`,
        then: "then",
      },
      labels,
    ),
  );

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const context = $derived(opensOn === "context");
  /** The two kinds share every part but the root, trigger and content. */
  const Kind = $derived(context ? ContextMenu : DropdownMenu);

  /** Opened with ArrowUp: start on the last item, as menus on macOS do. */
  let fromEnd = false;
  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere();
  });

  function triggerProps(props: MenuTriggerProps): MenuTriggerProps {
    if (context) {
      // The element keeps its own place in the tab order, and a held press
      // on iOS opens the menu, not the system's callout.
      const { tabindex: _tabindex, style, ...rest } = props;
      return {
        ...rest,
        style: `${typeof style === "string" ? style : ""};-webkit-touch-callout:none`,
      };
    }
    const onkeydown = props.onkeydown as
      ((e: KeyboardEvent) => void) | undefined;
    return {
      ...props,
      onkeydown(event: KeyboardEvent) {
        // Keys that open the menu are the menu's, not the app's shortcuts.
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key))
          event.stopPropagation();
        if (event.key === "ArrowUp" && !open) {
          event.preventDefault();
          fromEnd = true;
          open = true;
          return;
        }
        onkeydown?.(event);
      },
    };
  }

  /**
   * Keys pressed in an open menu stay in it, so an app's single-key
   * shortcuts on document or window don't fire while someone types to jump.
   * Escape too, so the menu closes itself rather than leave it to Bits UI's
   * listener on document. Chords with Cmd, Ctrl or Alt pass, so app commands
   * like Cmd+K still work while it is open (the rule of `containKeys`).
   */
  function onMenuKey(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      open = false;
    }
    keepKey(event);
  }

  function onOpenAutoFocus(event: Event) {
    if (!fromEnd) return;
    fromEnd = false;
    event.preventDefault();
    const enabled = ref?.querySelectorAll<HTMLElement>(
      "[role^='menuitem']:not([data-disabled])",
    );
    enabled?.[enabled.length - 1]?.focus();
  }

  const isAction = (item: MenuItem): item is MenuAction =>
    !("separator" in item) && !("heading" in item);

  /** Any checkable item makes room for the tick on every row, so labels line up. */
  const checkable = $derived(
    items.some((item) => isAction(item) && item.checked !== undefined),
  );

  /** Items in render order; neighbouring radio items share one radio group. */
  type Block =
    { kind: "item"; item: MenuAction } | { kind: "radio"; items: MenuAction[] };
  /** Runs of blocks between separators; a heading starts a named one. */
  type Section =
    | { kind: "separator" }
    | { kind: "group"; heading?: string; blocks: Block[] };
  const sections = $derived.by(() => {
    const out: Section[] = [];
    let group: { kind: "group"; heading?: string; blocks: Block[] } | undefined;
    for (const item of items) {
      if ("separator" in item) {
        out.push({ kind: "separator" });
        group = undefined;
      } else if ("heading" in item) {
        group = { kind: "group", heading: item.heading, blocks: [] };
        out.push(group);
      } else {
        if (!group) {
          group = { kind: "group", blocks: [] };
          out.push(group);
        }
        const blocks = group.blocks;
        if (item.radio && item.checked !== undefined) {
          const last = blocks.at(-1);
          if (last?.kind === "radio") last.items.push(item);
          else blocks.push({ kind: "radio", items: [item] });
        } else blocks.push({ kind: "item", item });
      }
    }
    return out;
  });

  /** The item's key caps: one string is one cap. */
  function caps(item: MenuAction): string[] | string[][] | undefined {
    if (!item.keys) return undefined;
    return Array.isArray(item.keys) ? item.keys : [item.keys];
  }

  const modifiers: Record<string, string> = {
    "⌘": "Meta",
    "⇧": "Shift",
    "⌥": "Alt",
    "⌃": "Control",
    Ctrl: "Control",
  };
  /**
   * ["⌘", "⇧", "L"] → "Meta+Shift+L", for aria-keyshortcuts. A sequence has
   * no form there, so it is left to the caps' spoken name ("N then P").
   */
  const keyshortcuts = (keys: string[] | string[][] | undefined) =>
    keys?.some(Array.isArray)
      ? undefined
      : (keys as string[] | undefined)
          ?.map((key) => modifiers[key] ?? key)
          .join("+");
  /** A sequence is said as "Shortcut: N then P", since keyshortcuts can't hold it. */
  const sequence = (
    keys: string[] | string[][] | undefined,
  ): Record<string, string> =>
    keys?.some(Array.isArray)
      ? {
          "aria-description": words.sequence(
            (keys as string[][]).map((step) => step.join("+")),
          ),
        }
      : {};

  const radioValue = (group: MenuAction[]) =>
    String(group.findIndex((item) => item.checked));
</script>

{#snippet body(item: MenuAction, checked: boolean, radio: boolean)}
  {@const keys = caps(item)}
  {#if checkable}
    <span class="mica-menu-check" aria-hidden="true">
      {#if checked && radio}
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /></svg>
      {:else if checked}
        <Icon name="check" size="xl" />
      {/if}
    </span>
  {/if}
  {#if item.chip}
    <IconChip size="xs" icon={item.chip.icon} color={item.chip.color}>
      {item.chip.text ?? item.label.trim().charAt(0).toUpperCase()}
    </IconChip>
  {/if}
  <span class="mica-menu-label">{item.label}</span>
  {#if item.hint}<span class="mica-menu-hint">{item.hint}</span>{/if}
  {#if keys}<span class="mica-menu-shortcut" aria-hidden="true">
      <Kbd {keys} labels={{ then: words.then }} />
    </span>{/if}
{/snippet}

{#snippet blockOf(block: Block)}
  {#if block.kind === "radio"}
    <DropdownMenu.RadioGroup
      value={radioValue(block.items)}
      onValueChange={(value) => block.items[+value]?.onselect()}
    >
      {#each block.items as item, i (i)}
        <DropdownMenu.RadioItem
          value={String(i)}
          disabled={item.disabled}
          closeOnSelect={!item.keepOpen}
        >
          {#snippet child({ props })}
            <div
              {...props}
              class="mica-menu-item"
              class:danger={item.danger}
              aria-keyshortcuts={keyshortcuts(caps(item))}
              {...sequence(caps(item))}
            >
              {@render body(item, !!item.checked, true)}
            </div>
          {/snippet}
        </DropdownMenu.RadioItem>
      {/each}
    </DropdownMenu.RadioGroup>
  {:else if block.item.checked !== undefined}
    {@const item = block.item}
    <DropdownMenu.CheckboxItem
      checked={item.checked}
      onCheckedChange={() => item.onselect()}
      disabled={item.disabled}
      closeOnSelect={!item.keepOpen}
    >
      {#snippet child({ props })}
        <div
          {...props}
          class="mica-menu-item"
          class:danger={item.danger}
          aria-keyshortcuts={keyshortcuts(caps(item))}
          {...sequence(caps(item))}
        >
          {@render body(item, !!item.checked, false)}
        </div>
      {/snippet}
    </DropdownMenu.CheckboxItem>
  {:else}
    {@const item = block.item}
    <DropdownMenu.Item
      disabled={item.disabled}
      closeOnSelect={!item.keepOpen}
      onSelect={() => item.onselect()}
    >
      {#snippet child({ props })}
        <div
          {...props}
          class="mica-menu-item"
          class:danger={item.danger}
          aria-keyshortcuts={keyshortcuts(caps(item))}
          {...sequence(caps(item))}
        >
          {@render body(item, false, false)}
        </div>
      {/snippet}
    </DropdownMenu.Item>
  {/if}
{/snippet}

<Kind.Root bind:open>
  <Kind.Trigger>
    {#snippet child({ props })}{@render trigger(triggerProps(props))}{/snippet}
  </Kind.Trigger>
  <Kind.Portal>
    <Kind.Content
      {...rest as DropdownMenu.ContentProps}
      bind:ref
      {onOpenAutoFocus}
      align={context ? "start" : align}
      sideOffset={context ? 2 : 6}
      collisionPadding={8}
      aria-label={label}
    >
      {#snippet child({ wrapperProps, props })}
        <div {...wrapperProps} class="mica-menu-layer">
          <div
            {...props}
            class={["mica-menu", className]}
            data-theme={theme}
            onkeydown={(event) => {
              (props.onkeydown as ((e: KeyboardEvent) => void) | undefined)?.(
                event,
              );
              onMenuKey(event);
            }}
          >
            {#each sections as section, index (index)}
              {#if section.kind === "separator"}
                <DropdownMenu.Separator>
                  {#snippet child({ props })}
                    <div {...props} class="mica-menu-separator"></div>
                  {/snippet}
                </DropdownMenu.Separator>
              {:else if section.heading}
                <DropdownMenu.Group>
                  <DropdownMenu.GroupHeading>
                    {#snippet child({ props })}
                      <div {...props} class="mica-menu-heading">
                        {section.heading}
                      </div>
                    {/snippet}
                  </DropdownMenu.GroupHeading>
                  {#each section.blocks as block, i (i)}
                    {@render blockOf(block)}
                  {/each}
                </DropdownMenu.Group>
              {:else}
                {#each section.blocks as block, i (i)}
                  {@render blockOf(block)}
                {/each}
              {/if}
            {/each}
          </div>
        </div>
      {/snippet}
    </Kind.Content>
  </Kind.Portal>
</Kind.Root>

<style>
  @layer mica {
    .mica-menu-layer {
      z-index: var(--mica-z-popover) !important;
    }
    /* Material 3's menu: surface-container, extra-small corners, elevation
       2, 8 above and below the items. */
    .mica-menu {
      display: flex;
      flex-direction: column;
      min-width: var(--mica-menu-min-width);
      max-width: min(var(--mica-popover-md), calc(100vw - var(--mica-space-4)));
      max-height: min(
        var(--mica-menu-max-height),
        var(
          --bits-dropdown-menu-content-available-height,
          var(
            --bits-context-menu-content-available-height,
            var(--mica-menu-max-height)
          )
        )
      );
      overflow-y: auto;
      padding: var(--mica-space-2) 0;
      border: 0;
      border-radius: var(--mica-shape-extra-small);
      background: var(--mica-surface-container);
      box-shadow: var(--mica-elevation-2);
      color: var(--mica-on-surface);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      transform-origin: var(
        --bits-dropdown-menu-content-transform-origin,
        var(--bits-context-menu-content-transform-origin)
      );
      outline: none;
    }
    .mica-menu[data-state="open"] {
      animation: enter
        max(var(--mica-duration-short3), var(--mica-reduced-fade))
        var(--mica-easing-standard-decelerate);
    }
    .mica-menu[data-state="closed"] {
      animation: leave
        max(var(--mica-duration-short2), var(--mica-reduced-fade))
        var(--mica-easing-standard-accelerate);
    }
    /* Items: 48 high, 12 from the edges and between their parts, label-large
       on-surface, with on-surface's state layer under the pointer or the
       keys. A checked item sits on secondary-container, as Material's
       selected menu item. */
    .mica-menu-item {
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--mica-space-3);
      height: var(--mica-space-12);
      padding: 0 var(--mica-space-3);
      border-radius: var(--mica-shape-none);
      white-space: nowrap;
      cursor: default;
      outline: none;
      user-select: none;
    }
    .mica-menu-item[data-highlighted] {
      background: var(--mica-hover);
    }
    .mica-menu-item[data-state="checked"] {
      background: var(--mica-secondary-container);
      color: var(--mica-on-secondary-container);
    }
    .mica-menu-item[data-state="checked"][data-highlighted] {
      background: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-hover),
        var(--mica-secondary-container)
      );
    }
    .mica-menu-item.danger {
      color: var(--mica-error);
    }
    .mica-menu-item[data-disabled] {
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
    }
    .mica-menu-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* Trailing text: label-large on-surface-variant. */
    .mica-menu-hint {
      flex: none;
      color: var(--mica-on-surface-variant);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .mica-menu-item[data-state="checked"] .mica-menu-hint {
      color: inherit;
    }
    .mica-menu-hint + .mica-menu-shortcut {
      margin-left: calc(-1 * var(--mica-space-1));
    }
    .mica-menu-shortcut {
      display: inline-flex;
      flex: none;
    }
    /* The leading check: Material's 24 icon. */
    .mica-menu-check {
      display: inline-grid;
      flex: none;
      place-items: center;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .mica-menu-check svg {
      width: 100%;
      height: 100%;
    }
    .mica-menu-check circle {
      fill: currentColor;
    }
    .mica-menu-heading {
      flex: none;
      padding: var(--mica-space-2) var(--mica-space-3) var(--mica-space-1);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
      user-select: none;
    }
    .mica-menu-separator {
      flex: none;
      height: var(--mica-line-width);
      margin: var(--mica-space-2) 0;
      background: var(--mica-outline-variant);
    }

    @keyframes enter {
      from {
        opacity: 0;
        transform: scale(var(--mica-enter-scale));
      }
    }
    @keyframes leave {
      to {
        opacity: 0;
        transform: scale(var(--mica-enter-scale));
      }
    }
    /* No keyboard to press it on. */
    @media (hover: none) {
      .mica-menu-shortcut {
        display: none;
      }
    }
  }
</style>
