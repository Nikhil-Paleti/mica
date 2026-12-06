<script lang="ts" module>
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface MenuAction {
    label: string;
    /** Shown on the right, e.g. "⌘L". Display only: the app owns the shortcut. */
    shortcut?: string;
    danger?: boolean;
    disabled?: boolean;
    onselect: () => void;
  }
  export interface MenuSeparator {
    separator: true;
  }
  export type MenuItem = MenuAction | MenuSeparator;
  /** Props to spread onto the trigger button. */
  export type MenuTriggerProps = HTMLButtonAttributes;
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { createAttachmentKey } from "svelte/attachments";
  import {
    containKeys,
    follow,
    onPressOutside,
    portal,
    type Align,
  } from "./floating";
  import { edge, step, typeahead } from "./list";

  interface Props {
    items: MenuItem[];
    /** Name of the menu, for screen readers ("Issue actions"). */
    label: string;
    /** Line the menu up with the trigger's left (start) or right (end) edge. */
    align?: Align;
    /**
     * The button that opens the menu. Spread the props onto it:
     * `{#snippet trigger(props)}<button {...props}>…</button>{/snippet}`
     */
    trigger: Snippet<[MenuTriggerProps]>;
  }

  let { items, label, align = "start", trigger }: Props = $props();

  const uid = $props.id();
  const menuId = `${uid}-menu`;
  const itemId = (index: number) => `${uid}-item-${index}`;

  let open = $state(false);
  let active = $state(-1);
  let anchor: HTMLElement | undefined = $state();
  let layer: HTMLDivElement | undefined = $state();
  let menu: HTMLDivElement | undefined = $state();
  let typed = "";
  let typedAt = 0;

  const isAction = (item: MenuItem | undefined): item is MenuAction =>
    !!item && !("separator" in item);
  const isDisabled = (index: number) => {
    const item = items[index];
    return !isAction(item) || !!item.disabled;
  };

  function show(at: "first" | "last" = "first") {
    open = true;
    active = edge(items.length, at, isDisabled);
  }

  function hide(refocus = true) {
    open = false;
    if (refocus) anchor?.focus();
  }

  function activate(index: number) {
    const item = items[index];
    if (!isAction(item) || item.disabled) return;
    hide();
    item.onselect();
  }

  const attachAnchor = (node: HTMLElement) => {
    anchor = node;
    return () => {
      if (anchor === node) anchor = undefined;
    };
  };
  const anchorKey = createAttachmentKey();

  const triggerProps: MenuTriggerProps = $derived({
    type: "button" as const,
    "aria-haspopup": "menu",
    "aria-expanded": open,
    "aria-controls": open ? menuId : undefined,
    onclick: () => (open ? hide() : show()),
    onkeydown: (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        event.stopPropagation();
        show(event.key === "ArrowUp" ? "last" : "first");
      }
    },
    [anchorKey]: attachAnchor,
  });

  function onMenuKey(event: KeyboardEvent) {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        active = step(
          items.length,
          active,
          event.key === "ArrowDown" ? 1 : -1,
          isDisabled,
        );
        return;
      case "Home":
      case "End":
        event.preventDefault();
        active = edge(
          items.length,
          event.key === "Home" ? "first" : "last",
          isDisabled,
        );
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        activate(active);
        return;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        hide();
        return;
      case "Tab":
        event.preventDefault();
        hide();
        return;
    }
    if (event.key.length !== 1 || event.metaKey || event.ctrlKey) return;
    const now = Date.now();
    typed = now - typedAt > 600 ? event.key : typed + event.key;
    typedAt = now;
    const found = typeahead(
      items.map((item) => (isAction(item) ? item.label : "")),
      typed,
      typed.length > 1 ? active - 1 : active,
      isDisabled,
    );
    if (found >= 0) active = found;
  }

  $effect(() => {
    if (!open || !anchor || !layer) return;
    const stopFollow = follow(anchor, layer, { align });
    const stopOutside = onPressOutside(
      () => [anchor, layer],
      () => hide(false),
    );
    menu?.focus();
    return () => {
      stopFollow();
      stopOutside();
    };
  });
</script>

{@render trigger(triggerProps)}

{#if open}
  <div
    class="layer"
    bind:this={layer}
    {@attach portal}
    {@attach containKeys(onMenuKey)}
  >
    <div
      bind:this={menu}
      id={menuId}
      class="menu"
      role="menu"
      aria-label={label}
      tabindex="-1"
      aria-activedescendant={active >= 0 ? itemId(active) : undefined}
    >
      {#each items as item, index (index)}
        {#if isAction(item)}
          <!-- Keys are handled by the menu through aria-activedescendant. -->
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <div
            id={itemId(index)}
            class="item"
            class:active={index === active}
            class:danger={item.danger}
            role="menuitem"
            tabindex="-1"
            aria-disabled={item.disabled || undefined}
            onmousedown={(event) => event.preventDefault()}
            onpointermove={() => {
              if (!item.disabled) active = index;
            }}
            onclick={() => activate(index)}
          >
            <span class="label">{item.label}</span>
            {#if item.shortcut}<span class="shortcut">
                {item.shortcut}
              </span>{/if}
          </div>
        {:else}
          <div class="separator" role="separator"></div>
        {/if}
      {/each}
    </div>
  </div>
{/if}

<style>
  .layer {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--mica-z-popover);
    min-width: 200px;
    max-width: min(320px, calc(100vw - 16px));
    padding: 5px;
    border: var(--mica-line-width) solid var(--mica-glass-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-glass);
    -webkit-backdrop-filter: var(--mica-glass-filter);
    backdrop-filter: var(--mica-glass-filter);
    box-shadow: var(--mica-shadow);
    color: var(--mica-text);
    font-family: var(--mica-font-sans);
    font-size: var(--mica-font-size-md);
    line-height: var(--mica-leading);
    animation: pop var(--mica-duration-base) var(--mica-ease);
  }
  .menu {
    display: flex;
    flex-direction: column;
    max-height: min(420px, calc(100vh - 16px));
    overflow-y: auto;
    outline: none;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 9px;
    height: var(--mica-row);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-sm);
    white-space: nowrap;
    cursor: default;
    outline: none;
  }
  .item.active {
    background: var(--mica-accent-soft);
  }
  .item.danger {
    color: var(--mica-danger-text);
  }
  .item[aria-disabled="true"] {
    color: var(--mica-text-disabled);
  }
  .label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .shortcut {
    flex: none;
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-xs);
  }
  .separator {
    height: 1px;
    margin: var(--mica-space-1) 6px;
    background: var(--mica-line);
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.98);
    }
  }
</style>
