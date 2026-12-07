<script lang="ts" module>
  export interface ComboboxOption<T> {
    value: T;
    label: string;
    /** Extra words that also find it, not shown. */
    keywords?: string;
    /** Shown on the right. */
    hint?: string;
    disabled?: boolean;
  }
</script>

<script lang="ts" generics="T">
  import type { Snippet } from "svelte";
  import { containKeys, follow, onPressOutside, portal } from "./floating";
  import Highlight from "./Highlight.svelte";
  import { edge, step } from "./list";
  import { rank } from "./match";

  interface Props {
    options: ComboboxOption<T>[];
    /** The chosen value. Bindable. */
    value?: T;
    /** What it picks ("Project"). Names the field for screen readers. */
    label: string;
    placeholder?: string;
    /** Offers "Create “text”" when nothing matches exactly. */
    oncreate?: (text: string) => void;
    createLabel?: (text: string) => string;
    emptyText?: string;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    /** Leading content for an option, e.g. a color dot. */
    icon?: Snippet<[ComboboxOption<T>]>;
    onchange?: (value: T) => void;
    id?: string;
    class?: string;
  }

  let {
    options,
    value = $bindable(),
    label,
    placeholder = "Search…",
    oncreate,
    createLabel = (text) => `Create “${text}”`,
    emptyText = "No matches",
    disabled = false,
    size = "md",
    icon,
    onchange,
    id,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
  const listId = `${uid}-list`;
  const optionId = (index: number) => `${uid}-option-${index}`;

  let open = $state(false);
  let query = $state("");
  let typing = $state(false);
  let active = $state(-1);
  let input: HTMLInputElement | undefined = $state();
  let layer: HTMLDivElement | undefined = $state();

  const selected = $derived(options.find((o) => Object.is(o.value, value)));
  const shown = $derived(
    rank(options, typing ? query : "", (o) =>
      o.keywords ? `${o.label} ${o.keywords}` : o.label,
    ),
  );
  const canCreate = $derived(
    !!oncreate &&
      typing &&
      query.trim() !== "" &&
      !options.some(
        (o) => o.label.toLowerCase() === query.trim().toLowerCase(),
      ),
  );
  /** Rows: the matches, then the create row. */
  const count = $derived(shown.length + (canCreate ? 1 : 0));
  const isDisabled = (index: number) => !!shown[index]?.item.disabled;

  function show() {
    if (disabled || open) return;
    open = true;
    typing = false;
    query = "";
    const current = options.findIndex((o) => Object.is(o.value, value));
    active = current >= 0 ? current : edge(options.length, "first", isDisabled);
  }

  function hide() {
    open = false;
    typing = false;
    query = "";
  }

  function pick(index: number) {
    if (index === shown.length && canCreate) {
      oncreate?.(query.trim());
      hide();
      return;
    }
    const option = shown[index]?.item;
    if (!option || option.disabled) return;
    value = option.value;
    onchange?.(option.value);
    hide();
  }

  function onInput() {
    typing = true;
    open = true;
    active = shown.length
      ? edge(shown.length, "first", isDisabled)
      : canCreate
        ? 0
        : -1;
  }

  function onKey(event: KeyboardEvent) {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        if (!open) {
          show();
          return;
        }
        const dir = event.key === "ArrowDown" ? 1 : -1;
        active = step(count, active, dir, isDisabled);
        return;
      }
      case "Enter":
        if (!open) return;
        event.preventDefault();
        pick(active);
        return;
      case "Escape":
        if (!open) return;
        event.preventDefault();
        hide();
        return;
      case "Tab":
        hide();
        return;
    }
  }

  $effect(() => {
    if (!open || !input || !layer) return;
    const stopFollow = follow(input, layer, { matchWidth: true });
    const stopOutside = onPressOutside(() => [input, layer], hide);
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

<div class="combobox {size} {className}" class:disabled>
  {#if selected && icon && !typing}
    <span class="lead">{@render icon(selected)}</span>
  {/if}
  <input
    bind:this={input}
    bind:value={
      () => (typing ? query : (selected?.label ?? "")), (text) => (query = text)
    }
    {id}
    type="text"
    role="combobox"
    aria-label={label}
    aria-expanded={open}
    aria-controls={open ? listId : undefined}
    aria-autocomplete="list"
    aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
    {placeholder}
    {disabled}
    autocomplete="off"
    spellcheck="false"
    onfocus={show}
    onclick={show}
    oninput={onInput}
    {@attach containKeys(onKey)}
  />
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
</div>

{#if open}
  <div class="layer" bind:this={layer} {@attach portal}>
    <div id={listId} class="list" role="listbox" aria-label={label}>
      {#each shown as { item: option, match }, index (index)}
        <!-- Keys are handled by the input through aria-activedescendant. -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          id={optionId(index)}
          class="option"
          class:active={index === active}
          role="option"
          tabindex="-1"
          aria-selected={Object.is(option.value, value)}
          aria-disabled={option.disabled || undefined}
          onmousedown={(event) => event.preventDefault()}
          onpointermove={() => {
            if (!option.disabled) active = index;
          }}
          onclick={() => pick(index)}
        >
          {#if icon}{@render icon(option)}{/if}
          <span class="label">
            <Highlight
              text={option.label}
              ranges={match.ranges.filter(([s]) => s < option.label.length)}
            />
          </span>
          {#if option.hint}<span class="hint">{option.hint}</span>{/if}
        </div>
      {/each}
      {#if canCreate}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          id={optionId(shown.length)}
          class="option create"
          class:active={active === shown.length}
          role="option"
          tabindex="-1"
          aria-selected="false"
          onmousedown={(event) => event.preventDefault()}
          onpointermove={() => (active = shown.length)}
          onclick={() => pick(shown.length)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span class="label">{createLabel(query.trim())}</span>
        </div>
      {/if}
      {#if count === 0}<div class="empty">{emptyText}</div>{/if}
    </div>
  </div>
{/if}

<style>
  .combobox {
    position: relative;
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
    font-size: var(--mica-font-size-md);
    transition:
      border-color var(--mica-duration-fast) var(--mica-ease),
      box-shadow var(--mica-duration-fast) var(--mica-ease);
  }
  .sm {
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-sm);
    font-size: var(--mica-font-size-sm);
  }
  .lg {
    height: var(--mica-control-lg);
    padding: 0 var(--mica-space-3);
    border-radius: var(--mica-radius-lg);
    font-size: var(--mica-font-size-lg);
  }
  .combobox:hover:not(.disabled) {
    border-color: var(--mica-gray-7);
  }
  .combobox:focus-within {
    border-color: var(--mica-accent);
    box-shadow: 0 0 0 3px var(--mica-accent-soft);
  }
  .disabled {
    opacity: var(--mica-disabled-opacity);
  }
  .lead {
    display: inline-flex;
    flex: none;
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-family: var(--mica-font-sans);
    outline: none;
  }
  input::placeholder {
    color: var(--mica-text-3);
  }
  input:disabled {
    cursor: not-allowed;
  }
  .chevron {
    flex: none;
    color: var(--mica-text-3);
    pointer-events: none;
  }

  .layer {
    position: fixed;
    top: 0;
    left: 0;
    z-index: var(--mica-z-popover);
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
  .list {
    max-height: 280px;
    overflow-y: auto;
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
  }
  .option.active {
    background: var(--mica-accent-soft);
  }
  .option[aria-selected="true"] .label {
    font-weight: var(--mica-weight-medium);
  }
  .option[aria-disabled="true"] {
    color: var(--mica-text-disabled);
  }
  .create {
    color: var(--mica-text-2);
  }
  .label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hint {
    flex: none;
    color: var(--mica-text-2);
    font-size: var(--mica-font-size-xs);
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
