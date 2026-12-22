<script lang="ts" module>
  import type { Option } from "../utils/option";

  /** The words a Select shows of its own. Pass any of them in `labels`. */
  export interface SelectLabels {
    /** Shown when the search finds nothing. */
    empty: string;
  }
</script>

<script lang="ts" generics="T">
  import { reportOpen } from "../utils/open.svelte";
  import { Command, Popover, Select } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";
  import Field from "./Field.svelte";
  import Icon from "../icons/Icon.svelte";
  import { themeHere } from "../utils/floating";
  import { withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLButtonAttributes,
    "class" | "children" | "value" | "onchange"
  > & {
    options: Option<T>[];
    /** The chosen value. Bindable. */
    value?: T;
    /** What the select picks ("Status"). Read by screen readers; shown above with `showLabel`. */
    label: string;
    /**
     * Show the label above the select, styled like a TextField's. Hidden by
     * default for now (it still names the select for screen readers). The
     * plan for a later release: the label shows by default, like every text-like field,
     * and `hideLabel` is the way to hide it, so `showLabel` goes.
     */
    showLabel?: boolean;
    /**
     * Hide the label visually; it still names the select. Wins over
     * `showLabel`, so `hideLabel={false}` shows it too. Pass it now where the
     * label should stay hidden once labels show by default.
     */
    hideLabel?: boolean;
    placeholder?: string;
    /** Adds a filter field at the top of the list. */
    searchable?: boolean;
    searchPlaceholder?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `empty`: "No matches". The placeholders are the props above.
     */
    labels?: Partial<SelectLabels>;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    /** The trigger button, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
    class?: ClassValue;
    /** Leading content for an option, e.g. a status ring. Shown in the list and the trigger. */
    icon?: Snippet<[Option<T>]>;
    onchange?: (value: T) => void;
    /**
     * Whether the list is open. Bindable: `bind:open` follows it, and
     * setting it opens or closes the list from the app.
     */
    open?: boolean;
    /** Called with the new state each time the list opens or closes. */
    onopenchange?: (open: boolean) => void;
  };

  let {
    open = $bindable(false),
    onopenchange,
    options,
    value = $bindable(),
    label,
    showLabel = false,
    hideLabel,
    placeholder = "Select…",
    searchable = false,
    searchPlaceholder = "Search…",
    labels,
    disabled = false,
    size = "md",
    id,
    ref = $bindable(null),
    class: className,
    icon,
    onchange,
    ...rest
  }: Props = $props();

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const words = $derived(withLabels({ empty: "No matches" }, labels));

  /** `hideLabel` is the newer prop, so it decides when both are given. */
  const labelShown = $derived(hideLabel === undefined ? showLabel : !hideLabel);

  const uid = $props.id();
  const triggerId = $derived(id ?? `${uid}-trigger`);

  let query = $state("");
  /** Highlighted option in the searchable list, as Bits UI's Command value. */
  let highlighted = $state("");
  /** Opened with ArrowUp: start on the last option. */
  let fromEnd = false;
  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();
  $effect.pre(() => {
    if (open) theme = themeHere();
  });

  // Bits UI works with string values; an option's index stands in for it.
  const current = $derived(
    options.findIndex((option) => Object.is(option.value, value)),
  );
  const selected = $derived(current >= 0 ? options[current] : undefined);
  const items = $derived(
    options.map((option, index) => ({
      value: String(index),
      label: option.label,
      disabled: option.disabled,
    })),
  );
  const shown = $derived(
    options
      .map((option, index) => ({ option, index }))
      .filter(
        ({ option }) =>
          !searchable ||
          !query ||
          option.label.toLowerCase().includes(query.toLowerCase()),
      ),
  );

  function pick(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    value = option.value;
    onchange?.(option.value);
    open = false;
  }

  $effect(() => {
    if (!open) return;
    query = "";
    highlighted = current >= 0 && !selected?.disabled ? String(current) : "";
  });

  type Handler = ((event: KeyboardEvent) => void) | undefined;

  /**
   * Keys pressed while the list is open stay with the select, so an app's
   * single-key shortcuts don't fire while someone picks. Chords with ⌘ or
   * Ctrl go on. A key that is an option's hint picks that option. Returns
   * true when the key was used up here.
   */
  function onListKey(event: KeyboardEvent): boolean {
    if (event.metaKey || event.ctrlKey) return false;
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      open = false;
      return true;
    }
    const inSearch = event.target instanceof HTMLInputElement;
    if (!inSearch && event.key.length === 1) {
      const byHint = options.findIndex(
        (option) => !option.disabled && option.hint === event.key,
      );
      if (byHint >= 0) {
        event.preventDefault();
        pick(byHint);
        return true;
      }
    }
    return false;
  }

  /** Set by a pointer press on the trigger, which Bits UI opens on. */
  let pressed = false;

  function triggerProps(props: Record<string, unknown>) {
    const onkeydown = props.onkeydown as Handler;
    const onpointerdown = props.onpointerdown as
      ((event: PointerEvent) => void) | undefined;
    const onclick = props.onclick as ((event: MouseEvent) => void) | undefined;
    return {
      ...props,
      onpointerdown(event: PointerEvent) {
        pressed = true;
        onpointerdown?.(event);
      },
      // A click with no press before it comes from the field's <label>:
      // open, like a native select does.
      onclick(event: MouseEvent) {
        onclick?.(event);
        if (!pressed && !open && !disabled && !searchable) open = true;
        pressed = false;
      },
      id: triggerId,
      "aria-label": selected ? `${label}: ${selected.label}` : label,
      onkeydown(event: KeyboardEvent) {
        // Bits UI's Select keeps focus on the trigger while the list is open.
        if (open && !searchable) {
          if (!onListKey(event)) onkeydown?.(event);
          return;
        }
        // Keys that open the list are the select's, not the app's shortcuts.
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key))
          event.stopPropagation();
        const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
        if (arrow && !open && !disabled) {
          fromEnd = event.key === "ArrowUp";
          // The searchable list is a Popover, which opens only on Enter and
          // Space; Bits UI's Select opens on the arrows itself.
          if (searchable) {
            event.preventDefault();
            open = true;
            return;
          }
          if (fromEnd) {
            // Bits UI highlights the chosen or first option on opening; End
            // then moves to the last, as ArrowUp promises.
            const trigger = event.currentTarget as HTMLElement;
            fromEnd = false;
            onkeydown?.(event);
            setTimeout(() =>
              trigger.dispatchEvent(
                new KeyboardEvent("keydown", { key: "End", bubbles: true }),
              ),
            );
            return;
          }
        }
        onkeydown?.(event);
      },
    };
  }

  /** Keys in the searchable list (its field has focus). */
  function listKeys(props: Record<string, unknown>) {
    const onkeydown = props.onkeydown as Handler;
    return {
      ...props,
      onkeydown(event: KeyboardEvent) {
        if (!onListKey(event)) onkeydown?.(event);
      },
    };
  }

  function lastEnabled() {
    for (let index = options.length - 1; index >= 0; index--)
      if (!options[index]!.disabled) return String(index);
    return "";
  }

  function onOpenAutoFocus() {
    if (!fromEnd) return;
    fromEnd = false;
    highlighted = lastEnabled();
  }

  /**
   * Attachment: a searchable list opens at the chosen option. It scrolls the
   * list itself; Bits UI's own way also scrolls the page, to where the list
   * was before it had its place.
   */
  function openAtChosen(list: HTMLElement) {
    const chosen = list.querySelector<HTMLElement>(".selected");
    if (chosen) list.scrollTop = chosen.offsetTop - list.offsetTop;
  }
</script>

{#snippet face()}
  {#if selected && icon}{@render icon(selected)}{/if}
  <span class="mica-select-value" class:placeholder={!selected}>
    {selected?.label ?? placeholder}
  </span>
  <Icon
    name="chevron-down"
    size={size === "sm" ? "lg" : "xl"}
    class="mica-select-chevron"
  />
{/snippet}

{#snippet row(option: Option<T>, isSelected: boolean)}
  {#if icon}{@render icon(option)}{/if}
  <span class="mica-select-label">{option.label}</span>
  {#if option.hint}<span class="mica-select-hint">{option.hint}</span>{/if}
  <span class="mica-select-check" aria-hidden="true">
    {#if isSelected}
      <Icon name="check" />
    {/if}
  </span>
{/snippet}

{#snippet plain()}
  <Select.Root
    type="single"
    bind:open
    {items}
    {disabled}
    value={current >= 0 ? String(current) : ""}
    onValueChange={(next) => pick(Number(next))}
  >
    <Select.Trigger {...rest} bind:ref>
      {#snippet child({ props })}
        <button
          {...triggerProps(props)}
          class={["mica-select", size, className]}
        >
          {@render face()}
        </button>
      {/snippet}
    </Select.Trigger>
    <Select.Portal>
      <Select.Content align="start" sideOffset={6} collisionPadding={8}>
        {#snippet child({ wrapperProps, props })}
          <div {...wrapperProps} class="mica-select-layer">
            <div
              {...props}
              class="mica-select-list"
              data-theme={theme}
              aria-label={label}
            >
              <Select.Viewport>
                {#snippet child({ props })}
                  <div {...props} class="mica-select-viewport">
                    {#each options as option, index (index)}
                      <Select.Item
                        value={String(index)}
                        label={option.label}
                        disabled={option.disabled}
                      >
                        {#snippet child({ props, selected })}
                          <div
                            {...props}
                            class="mica-select-option"
                            class:selected
                          >
                            {@render row(option, selected)}
                          </div>
                        {/snippet}
                      </Select.Item>
                    {/each}
                  </div>
                {/snippet}
              </Select.Viewport>
            </div>
          </div>
        {/snippet}
      </Select.Content>
    </Select.Portal>
  </Select.Root>
{/snippet}

{#snippet search()}
  <Popover.Root bind:open>
    <Popover.Trigger {...rest} bind:ref {disabled}>
      {#snippet child({ props })}
        <button
          {...triggerProps(props)}
          class={["mica-select", size, className]}
        >
          {@render face()}
        </button>
      {/snippet}
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content
        {onOpenAutoFocus}
        align="start"
        sideOffset={6}
        collisionPadding={8}
      >
        {#snippet child({ wrapperProps, props })}
          <div {...wrapperProps} class="mica-select-layer">
            <div
              {...listKeys(props)}
              class="mica-select-list"
              data-theme={theme}
            >
              <Command.Root
                shouldFilter={false}
                disableInitialScroll
                bind:value={highlighted}
                {label}
              >
                {#snippet child({ props })}
                  <div {...props} class="mica-select-command">
                    <Command.Input
                      bind:value={query}
                      placeholder={searchPlaceholder}
                    >
                      {#snippet child({ props })}
                        <input
                          {...props}
                          oninput={(event) => {
                            (
                              props.oninput as ((e: Event) => void) | undefined
                            )?.(event);
                            query = event.currentTarget.value;
                          }}
                          class="mica-select-search"
                          aria-label={label}
                          autocomplete="off"
                          spellcheck="false"
                        />
                      {/snippet}
                    </Command.Input>
                    <Command.List>
                      {#snippet child({ props })}
                        <div
                          {...props}
                          {@attach openAtChosen}
                          class="mica-select-viewport"
                          aria-label={label}
                        >
                          {#each shown as { option, index } (index)}
                            <Command.Item
                              value={String(index)}
                              disabled={option.disabled}
                              onSelect={() => pick(index)}
                            >
                              {#snippet child({ props })}
                                <div
                                  {...props}
                                  class="mica-select-option"
                                  class:selected={index === current}
                                >
                                  {@render row(option, index === current)}
                                </div>
                              {/snippet}
                            </Command.Item>
                          {:else}
                            <div class="mica-select-empty">{words.empty}</div>
                          {/each}
                        </div>
                      {/snippet}
                    </Command.List>
                  </div>
                {/snippet}
              </Command.Root>
            </div>
          </div>
        {/snippet}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
{/snippet}

{#snippet control()}
  {#if searchable}{@render search()}{:else}{@render plain()}{/if}
{/snippet}

{#if labelShown}
  <Field {label} id={triggerId} class="mica-select-field">
    {#snippet children()}{@render control()}{/snippet}
  </Field>
{:else}
  {@render control()}
{/if}

<style>
  @layer mica {
    /* The trigger is Material 3's outlined field with a dropdown arrow: 56
       high (40 at sm), extra-small corners, a 1px outline, on-surface under
       the pointer, 2px primary while focused or open, body-large text. */
    .mica-select {
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-3);
      min-width: 0;
      max-width: 100%;
      height: var(--mica-field-height);
      padding: 0 var(--mica-space-3) 0 var(--mica-space-4);
      border: var(--mica-line-width) solid var(--mica-outline);
      border-radius: var(--mica-shape-extra-small);
      background: transparent;
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      cursor: pointer;
      user-select: none;
      transition:
        border-color var(--mica-duration-short2) var(--mica-easing-standard),
        box-shadow var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-select.sm {
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-2) 0 var(--mica-space-3);
      gap: var(--mica-space-2);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-select:hover:not(:disabled) {
      border-color: var(--mica-on-surface);
    }
    .mica-select[data-state="open"],
    .mica-select:focus-visible {
      border-color: var(--mica-primary);
      box-shadow: var(--mica-focus-field);
      outline: none;
    }
    .mica-select:disabled {
      opacity: 1;
      border-color: color-mix(
        in srgb,
        var(--mica-on-surface)
          calc(var(--mica-disabled-container-opacity) * 100%),
        transparent
      );
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .mica-select-value {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-align: left;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .placeholder {
      color: var(--mica-on-surface-variant);
    }
    .mica-select :global(.mica-select-chevron) {
      color: var(--mica-on-surface-variant);
      transition: transform var(--mica-duration-short3)
        var(--mica-easing-standard);
    }
    .mica-select[data-state="open"] :global(.mica-select-chevron) {
      transform: rotate(0.5turn);
    }
    .mica-select:disabled .placeholder,
    .mica-select:disabled :global(.mica-select-chevron) {
      color: inherit;
    }

    /* The list is Material 3's menu: surface-container, extra-small corners,
       elevation 2, 8px above and below, 48px items in label-large with 12px
       sides; the chosen item is secondary-container. */
    .mica-select-layer {
      z-index: var(--mica-z-popover) !important;
    }
    .mica-select-list {
      display: flex;
      flex-direction: column;
      min-width: max(
        var(--mica-combobox-min-width),
        var(--bits-floating-anchor-width)
      );
      max-width: min(
        var(--mica-combobox-max-width),
        calc(100vw - var(--mica-space-4))
      );
      /* Never taller than the room beside the trigger: the options scroll. */
      max-height: var(--bits-floating-available-height);
      padding: var(--mica-space-2) 0;
      border-radius: var(--mica-shape-extra-small);
      background: var(--mica-surface-container);
      box-shadow: var(--mica-elevation-2);
      color: var(--mica-on-surface);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      transform-origin: var(--bits-floating-transform-origin);
      outline: none;
    }
    .mica-select-list[data-state="open"] {
      animation: enter
        max(var(--mica-duration-short3), var(--mica-reduced-fade))
        var(--mica-easing-standard-decelerate);
    }
    .mica-select-list[data-state="closed"] {
      animation: leave
        max(var(--mica-duration-short2), var(--mica-reduced-fade))
        var(--mica-easing-standard-accelerate);
    }
    .mica-select-command {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .mica-select-search {
      flex: none;
      height: var(--mica-control-lg);
      margin: calc(-1 * var(--mica-space-2)) 0 var(--mica-space-2);
      padding: 0 var(--mica-space-3);
      border: 0;
      border-bottom: var(--mica-line-width) solid var(--mica-outline-variant);
      border-radius: var(--mica-shape-extra-small) var(--mica-shape-extra-small)
        0 0;
      background: transparent;
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      outline: none;
    }
    .mica-select-search::placeholder {
      color: var(--mica-on-surface-variant);
    }
    .mica-select-viewport {
      min-height: 0;
      max-height: var(--mica-combobox-max-height);
      overflow-y: auto;
    }
    .mica-select-option {
      --item-container: transparent;
      --item-label: var(--mica-on-surface);
      display: flex;
      align-items: center;
      gap: var(--mica-space-3);
      height: var(--mica-control-lg);
      padding: 0 var(--mica-space-3);
      background: var(--item-container);
      color: var(--item-label);
      white-space: nowrap;
      cursor: default;
      outline: none;
      user-select: none;
    }
    .mica-select-option.selected {
      --item-container: var(--mica-secondary-container);
      --item-label: var(--mica-on-secondary-container);
    }
    .mica-select-option[data-highlighted],
    .mica-select-option[data-selected]:is([data-command-item]) {
      background: color-mix(
        in srgb,
        var(--item-label) var(--mica-state-hover),
        var(--item-container)
      );
    }
    .mica-select-option[data-disabled] {
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
    }
    .mica-select-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mica-select-check {
      --mica-icon-md: var(--mica-icon-xl);
      display: inline-grid;
      flex: none;
      place-items: center;
      width: var(--mica-icon-xl);
      color: inherit;
    }
    .mica-select-hint {
      flex: none;
      min-width: 1ch;
      color: var(--mica-on-surface-variant);
      text-align: right;
    }
    .mica-select-empty {
      padding: var(--mica-space-4) var(--mica-space-3);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-align: center;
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
    /* iOS zooms the page into fields with text under 16px. */
    @media (pointer: coarse) {
      input {
        font-size: max(var(--mica-font-size-touch), 1em);
      }
    }
  }
</style>
