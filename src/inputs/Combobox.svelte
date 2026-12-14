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
  import { Combobox } from "bits-ui";
  import type { Snippet } from "svelte";
  import { themeHere } from "../utils/floating";
  import Highlight from "../display/Highlight.svelte";
  import { rank } from "../utils/match";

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

  /** Value of the "Create" row; options use their index. */
  const CREATE = "create";

  let open = $state(false);
  let query = $state("");
  /** True once something was typed since it opened: then the list filters. */
  let typing = $state(false);
  /** Theme of the section it opened from, kept while it is open. */
  let theme: string | undefined = $state();
  /** The field's box: the list lines up with it, not with the bare input. */
  let field: HTMLElement | null = $state(null);

  const current = $derived(options.findIndex((o) => Object.is(o.value, value)));
  const selected = $derived(options[current]);
  const shown = $derived(
    rank(
      options.map((item, index) => ({ ...item, index })),
      typing ? query : "",
      (o) => (o.keywords ? `${o.label} ${o.keywords}` : o.label),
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
  /** What the field shows: the text typed, or else the chosen option. */
  const display = $derived(typing ? query : (selected?.label ?? ""));

  $effect.pre(() => {
    if (open) theme = themeHere();
    else {
      typing = false;
      query = "";
    }
  });

  function choose(next: string) {
    // "" is Bits UI deselecting the current option: keep it.
    if (next === "") {
      open = false;
      return;
    }
    if (next === CREATE) {
      oncreate?.(query.trim());
    } else {
      const option = options[Number(next)];
      if (!option || option.disabled) return;
      value = option.value;
      onchange?.(option.value);
    }
    open = false;
  }

  function show(event: Event) {
    if (disabled) return;
    // Typing replaces the chosen label rather than adding to it.
    if (!open && !typing) (event.currentTarget as HTMLInputElement).select();
    open = true;
  }

  type Handler<E extends Event> = ((event: E) => void) | undefined;

  /** Bits UI's input props, plus mica's text, opening and key handling. */
  function inputProps(props: Record<string, unknown>) {
    const onkeydown = props.onkeydown as Handler<KeyboardEvent>;
    const oninput = props.oninput as Handler<Event>;
    return {
      ...props,
      value: display,
      oninput(event: Event) {
        query = (event.currentTarget as HTMLInputElement).value;
        typing = true;
        oninput?.(event);
      },
      onkeydown(event: KeyboardEvent) {
        // Escape is handled here: Bits UI listens for it on document,
        // which the key containment below keeps it from reaching.
        if (event.key === "Escape" && open) {
          event.preventDefault();
          open = false;
        } else onkeydown?.(event);
        // A text field's keys are its own, not the app's shortcuts.
        if (!event.metaKey && !event.ctrlKey && !event.altKey) {
          event.stopPropagation();
        }
      },
      onfocus: show,
      onclick: show,
    };
  }
</script>

<Combobox.Root
  type="single"
  loop
  allowDeselect={false}
  bind:open
  {disabled}
  value={current >= 0 ? String(current) : ""}
  onValueChange={choose}
>
  <div
    bind:this={field}
    class="mica-combobox combobox {size} {className}"
    class:disabled
  >
    {#if selected && icon && !typing}
      <span class="lead">{@render icon(selected)}</span>
    {/if}
    <Combobox.Input aria-label={label} {id}>
      {#snippet child({ props })}
        <input
          {...inputProps(props)}
          type="text"
          {placeholder}
          autocomplete="off"
          spellcheck="false"
        />
      {/snippet}
    </Combobox.Input>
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
  <Combobox.Portal>
    <Combobox.Content
      customAnchor={field}
      align="start"
      sideOffset={6}
      collisionPadding={8}
    >
      {#snippet child({ wrapperProps, props })}
        <div {...wrapperProps} class="layer">
          <div {...props} class="list" data-theme={theme} aria-label={label}>
            <Combobox.Viewport>
              {#snippet child({ props })}
                <div {...props} class="viewport">
                  {#each shown as { item: option, match } (option.index)}
                    <Combobox.Item
                      value={String(option.index)}
                      label={option.label}
                      disabled={option.disabled}
                    >
                      {#snippet child({ props, selected: isSelected })}
                        <div {...props} class="option">
                          {#if icon}{@render icon(option)}{/if}
                          <span class="label">
                            <Highlight
                              text={option.label}
                              ranges={match.ranges.filter(
                                ([start]) => start < option.label.length,
                              )}
                            />
                          </span>
                          {#if option.hint}
                            <span class="hint">{option.hint}</span>
                          {/if}
                          {#if isSelected}
                            <svg
                              class="check"
                              viewBox="0 0 16 16"
                              aria-hidden="true"
                            >
                              <path d="M3.5 8.5l3 3 6-7" />
                            </svg>
                          {/if}
                        </div>
                      {/snippet}
                    </Combobox.Item>
                  {/each}
                  {#if canCreate}
                    <Combobox.Item
                      value={CREATE}
                      label={createLabel(query.trim())}
                    >
                      {#snippet child({ props })}
                        <div {...props} class="option create">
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
                      {/snippet}
                    </Combobox.Item>
                  {/if}
                  {#if shown.length === 0 && !canCreate}
                    <div class="empty">{emptyText}</div>
                  {/if}
                </div>
              {/snippet}
            </Combobox.Viewport>
          </div>
        </div>
      {/snippet}
    </Combobox.Content>
  </Combobox.Portal>
</Combobox.Root>

<style>
  .combobox {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--mica-space-2);
    min-width: 0;
    height: var(--mica-control-md);
    padding: 0 11px;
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
    border-color: var(--mica-line-hover);
  }
  .combobox:focus-within {
    border-color: var(--mica-line-hover);
    box-shadow: var(--mica-focus-field);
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
    z-index: var(--mica-z-popover) !important;
  }
  .list {
    min-width: max(180px, var(--bits-combobox-anchor-width));
    max-width: min(360px, calc(100vw - 16px));
    padding: var(--mica-space-1);
    border: var(--mica-line-width) solid var(--mica-glass-line);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-glass);
    box-shadow: var(--mica-shadow-popover);
    color: var(--mica-text);
    font-family: var(--mica-font-sans);
    font-size: var(--mica-font-size-md);
    line-height: var(--mica-leading);
    transform-origin: var(--bits-combobox-content-transform-origin);
    outline: none;
  }
  .list[data-state="open"] {
    animation: enter var(--mica-duration-base) var(--mica-ease);
  }
  .list[data-state="closed"] {
    animation: leave var(--mica-duration-fast) var(--mica-ease-in);
  }
  .viewport {
    max-height: min(280px, var(--bits-combobox-content-available-height));
    overflow-y: auto;
  }
  .option {
    display: flex;
    align-items: center;
    gap: 9px;
    height: var(--mica-row);
    padding: 0 6px 0 var(--mica-space-3);
    border-radius: var(--mica-radius-xs);
    white-space: nowrap;
    cursor: default;
    outline: none;
  }
  .option[data-highlighted] {
    background: var(--mica-muted);
  }
  .option[data-disabled] {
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
    color: var(--mica-text-3);
    font-size: var(--mica-font-size-xs);
  }
  .check {
    flex: none;
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .empty {
    padding: 10px var(--mica-space-3);
    color: var(--mica-text-3);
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
</style>
