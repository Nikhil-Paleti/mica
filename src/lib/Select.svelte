<script lang="ts" module>
  export interface SelectOption<T> {
    value: T;
    label: string;
    /** Shown on the right, e.g. a shortcut. Typing it picks the option when the list has no search. */
    hint?: string;
    disabled?: boolean;
  }
</script>

<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import Field from "./Field.svelte";
  import { containKeys, follow, onPressOutside, portal } from "./floating";
  import { edge, step, typeahead } from "./list";

  interface Props {
    options: SelectOption<T>[];
    /** The chosen value. Bindable. */
    value?: T;
    /** What the select picks ("Status"). Read by screen readers; shown above with `showLabel`. */
    label: string;
    /** Show the label above the select, styled like a TextField's. */
    showLabel?: boolean;
    placeholder?: string;
    /** Adds a filter field at the top of the list. */
    searchable?: boolean;
    searchPlaceholder?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    id?: string;
    class?: string;
    /** Leading content for an option, e.g. a status ring. Shown in the list and the trigger. */
    icon?: Snippet<[SelectOption<T>]>;
    onchange?: (value: T) => void;
  }

  let {
    options,
    value = $bindable(),
    label,
    showLabel = false,
    placeholder = "Select…",
    searchable = false,
    searchPlaceholder = "Search…",
    disabled = false,
    size = "md",
    id,
    class: className = "",
    icon,
    onchange,
  }: Props = $props();

  const uid = $props.id();
  const triggerId = $derived(id ?? `${uid}-trigger`);
  const listId = `${uid}-list`;
  const optionId = (index: number) => `${uid}-option-${index}`;

  let open = $state(false);
  let query = $state("");
  let active = $state(-1);
  let trigger: HTMLButtonElement | undefined = $state();
  let layer: HTMLDivElement | undefined = $state();
  let list: HTMLDivElement | undefined = $state();
  let search: HTMLInputElement | undefined = $state();
  let typed = "";
  let typedAt = 0;

  const selected = $derived(options.find((o) => Object.is(o.value, value)));
  const shown = $derived(
    searchable && query
      ? options.filter((o) =>
          o.label.toLowerCase().includes(query.toLowerCase()),
        )
      : options,
  );
  const isDisabled = (index: number) => !!shown[index]?.disabled;

  function show(at: "selected" | "last" = "selected") {
    if (disabled) return;
    query = "";
    open = true;
    const current = options.findIndex((o) => Object.is(o.value, value));
    active =
      at === "last"
        ? edge(options.length, "last", isDisabled)
        : current >= 0 && !options[current]?.disabled
          ? current
          : edge(options.length, "first", isDisabled);
  }

  function hide(refocus = true) {
    open = false;
    if (refocus) trigger?.focus();
  }

  function pick(index: number) {
    const option = shown[index];
    if (!option || option.disabled) return;
    value = option.value;
    onchange?.(option.value);
    hide();
  }

  function onTriggerKey(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      show(event.key === "ArrowUp" ? "last" : "selected");
    }
  }

  function onListKey(event: KeyboardEvent) {
    const inSearch = event.target === search;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        active = step(
          shown.length,
          active,
          event.key === "ArrowDown" ? 1 : -1,
          isDisabled,
        );
        return;
      case "Home":
      case "End":
        if (inSearch) return;
        event.preventDefault();
        active = edge(
          shown.length,
          event.key === "Home" ? "first" : "last",
          isDisabled,
        );
        return;
      case "Enter":
        event.preventDefault();
        pick(active);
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
    if (inSearch || event.key.length !== 1 || event.metaKey || event.ctrlKey) {
      return;
    }
    const byHint = shown.findIndex((o) => !o.disabled && o.hint === event.key);
    if (byHint >= 0) {
      event.preventDefault();
      pick(byHint);
      return;
    }
    const now = Date.now();
    typed = now - typedAt > 600 ? event.key : typed + event.key;
    typedAt = now;
    const found = typeahead(
      shown.map((o) => o.label),
      typed,
      typed.length > 1 ? active - 1 : active,
      isDisabled,
    );
    if (found >= 0) active = found;
  }

  function onSearch() {
    active = edge(shown.length, "first", isDisabled);
  }

  $effect(() => {
    if (!open || !trigger || !layer) return;
    const stopFollow = follow(trigger, layer, { matchWidth: true });
    const stopOutside = onPressOutside(
      () => [trigger, layer],
      () => hide(false),
    );
    (search ?? list)?.focus();
    return () => {
      stopFollow();
      stopOutside();
    };
  });

  $effect(() => {
    if (open && active >= 0) {
      document
        .getElementById(optionId(active))
        ?.scrollIntoView?.({ block: "nearest" });
    }
  });
</script>

{#snippet button()}
  <button
    bind:this={trigger}
    id={triggerId}
    type="button"
    class="trigger {size} {className}"
    {disabled}
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={open ? listId : undefined}
    aria-label={selected ? `${label}: ${selected.label}` : label}
    onclick={() => (open ? hide() : show())}
    onkeydown={onTriggerKey}
  >
    {#if selected && icon}{@render icon(selected)}{/if}
    <span class="value" class:placeholder={!selected}>
      {selected?.label ?? placeholder}
    </span>
    <svg
      class="chevron"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </button>
{/snippet}

{#if showLabel}
  <Field {label} id={triggerId} class="mica-select-field">
    {#snippet children()}{@render button()}{/snippet}
  </Field>
{:else}
  {@render button()}
{/if}

{#if open}
  <div
    class="layer"
    bind:this={layer}
    {@attach portal}
    {@attach containKeys(onListKey)}
  >
    {#if searchable}
      <input
        bind:this={search}
        bind:value={query}
        class="search"
        type="text"
        role="combobox"
        aria-label={label}
        aria-expanded="true"
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        placeholder={searchPlaceholder}
        autocomplete="off"
        spellcheck="false"
        oninput={onSearch}
      />
    {/if}
    <div
      bind:this={list}
      id={listId}
      class="list"
      role="listbox"
      aria-label={label}
      tabindex={searchable ? undefined : -1}
      aria-activedescendant={!searchable && active >= 0
        ? optionId(active)
        : undefined}
    >
      {#each shown as option, index (index)}
        {@const isSelected = Object.is(option.value, value)}
        <!-- Keys are handled by the listbox through aria-activedescendant. -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          id={optionId(index)}
          class="option"
          class:active={index === active}
          role="option"
          tabindex="-1"
          aria-selected={isSelected}
          aria-disabled={option.disabled || undefined}
          onmousedown={(event) => event.preventDefault()}
          onpointermove={() => {
            if (!option.disabled) active = index;
          }}
          onclick={() => pick(index)}
        >
          {#if icon}{@render icon(option)}{/if}
          <span class="label">{option.label}</span>
          {#if isSelected}
            <svg
              class="check"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m5 12 5 5 9-10" />
            </svg>
          {/if}
          {#if option.hint}<span class="hint">{option.hint}</span>{/if}
        </div>
      {:else}
        <div class="empty">No matches</div>
      {/each}
    </div>
  </div>
{/if}

<style>
  .trigger {
    display: inline-flex;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
    height: var(--mica-control-md);
    padding: 0 10px;
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    color: var(--mica-text);
    font: inherit;
    font-size: var(--mica-font-size-md);
    cursor: pointer;
    transition:
      border-color var(--mica-duration-fast) var(--mica-ease),
      box-shadow var(--mica-duration-fast) var(--mica-ease);
  }
  .trigger.sm {
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-sm);
    font-size: var(--mica-font-size-sm);
  }
  .trigger.lg {
    height: var(--mica-control-lg);
    padding: 0 var(--mica-space-3);
    border-radius: var(--mica-radius-lg);
    font-size: var(--mica-font-size-lg);
  }
  .trigger:hover:not(:disabled) {
    border-color: var(--mica-gray-7);
  }
  .trigger[aria-expanded="true"] {
    border-color: var(--mica-accent);
    box-shadow: 0 0 0 3px var(--mica-accent-soft);
  }
  .trigger:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .trigger:disabled {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .value {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-align: left;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .placeholder {
    color: var(--mica-text-3);
  }
  .chevron {
    flex: none;
    color: var(--mica-text-3);
  }

  .layer {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--mica-z-popover);
    display: flex;
    flex-direction: column;
    min-width: 180px;
    max-width: min(360px, calc(100vw - 16px));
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
  .search {
    height: 30px;
    margin-bottom: var(--mica-space-1);
    padding: 0 var(--mica-space-2);
    border: 0;
    border-bottom: var(--mica-line-width) solid var(--mica-line);
    background: transparent;
    color: var(--mica-text);
    font: inherit;
    outline: none;
  }
  .search::placeholder {
    color: var(--mica-text-3);
  }
  .list {
    max-height: 280px;
    overflow-y: auto;
    outline: none;
  }
  .option {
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
  .option.active {
    background: var(--mica-accent-soft);
  }
  .option[aria-disabled="true"] {
    color: var(--mica-text-disabled);
  }
  .label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .check {
    flex: none;
    color: var(--mica-accent-text);
  }
  .hint {
    flex: none;
    min-width: 1ch;
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-xs);
    text-align: right;
  }
  .empty {
    padding: 6px var(--mica-space-2);
    color: var(--mica-text-3);
  }

  @keyframes pop {
    from {
      opacity: 0;
      transform: scale(0.98);
    }
  }
  /* iOS zooms the page into fields with text under 16px. */
  @media (pointer: coarse) {
    input {
      font-size: max(var(--mica-font-size-touch), 1em);
    }
  }
</style>
