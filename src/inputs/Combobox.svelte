<script lang="ts" module>
  import type { Option } from "../utils/option";

  /**
   * An `Option<T>` that can also be found by words it doesn't show. A
   * Combobox draws an option's `label` and `hint`.
   */
  export interface ComboboxOption<T> extends Option<T> {
    /** Extra words that also find it, not shown. */
    keywords?: string;
  }

  /** The words a Combobox shows of its own. Pass any of them in `labels`. */
  export interface ComboboxLabels {
    /** Shown when nothing matches and nothing can be created. */
    empty: string;
    /** The row that creates what was typed. */
    create: (text: string) => string;
  }
</script>

<script lang="ts" generics="T">
  import { reportOpen } from "../utils/open.svelte";
  import { Combobox } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLInputAttributes } from "svelte/elements";
  import { keepKey, themeHere } from "../utils/floating";
  import Highlight from "../display/Highlight.svelte";
  import Icon from "../icons/Icon.svelte";
  import Field from "./Field.svelte";
  import { rank } from "../utils/match";
  import { withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLInputAttributes,
    "class" | "children" | "size" | "value" | "onchange"
  > & {
    options: ComboboxOption<T>[];
    /** The chosen value. Bindable. */
    value?: T;
    /** What it picks ("Project"). Names the field; shown above with `showLabel`. */
    label: string;
    /**
     * Show the label above the field, styled like a TextField's. Hidden by
     * default for now (it still names the field for screen readers). The
     * plan for a later release: the label shows by default, like every text-like field,
     * and `hideLabel` is the way to hide it, so `showLabel` goes.
     */
    showLabel?: boolean;
    /**
     * Hide the label visually; it still names the field. Wins over
     * `showLabel`, so `hideLabel={false}` shows it too. Pass it now where the
     * label should stay hidden once labels show by default.
     */
    hideLabel?: boolean;
    placeholder?: string;
    /** Offers "Create “text”" when nothing matches exactly. */
    oncreate?: (text: string) => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `empty`: "No matches"; `create`: (text) => `Create “${text}”`.
     */
    labels?: Partial<ComboboxLabels>;
    disabled?: boolean;
    size?: "sm" | "md" | "lg";
    /** Leading content for an option, e.g. a color dot. */
    icon?: Snippet<[ComboboxOption<T>]>;
    onchange?: (value: T) => void;
    /** The text input, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLInputElement | null;
    class?: ClassValue;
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
    placeholder = "Search…",
    oncreate,
    labels,
    disabled = false,
    size = "md",
    icon,
    onchange,
    id,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  reportOpen(
    () => open,
    () => onopenchange,
  );

  const words = $derived(
    withLabels(
      {
        empty: "No matches",
        create: (text: string) => `Create “${text}”`,
      },
      labels,
    ),
  );

  /** `hideLabel` is the newer prop, so it decides when both are given. */
  const labelShown = $derived(hideLabel === undefined ? showLabel : !hideLabel);
  const uid = $props.id();
  const inputId = $derived(id ?? `${uid}-input`);

  /** Value of the "Create" row; options use their index. */
  const CREATE = "create";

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
    const onfocus = props.onfocus as Handler<Event>;
    const onclick = props.onclick as Handler<Event>;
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
        keepKey(event);
      },
      onfocus(event: Event) {
        onfocus?.(event);
        show(event);
      },
      onclick(event: Event) {
        onclick?.(event);
        show(event);
      },
    };
  }
</script>

{#snippet control()}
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
      class={["mica-combobox", size, className]}
      class:disabled
    >
      {#if selected && icon && !typing}
        <span class="mica-combobox-lead">{@render icon(selected)}</span>
      {/if}
      <Combobox.Input {...rest} bind:ref aria-label={label} id={inputId}>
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
      <Icon name="chevron-down" size="sm" class="mica-combobox-chevron" />
    </div>
    <Combobox.Portal>
      <Combobox.Content
        customAnchor={field}
        align="start"
        sideOffset={6}
        collisionPadding={8}
      >
        {#snippet child({ wrapperProps, props })}
          <div {...wrapperProps} class="mica-combobox-layer">
            <div
              {...props}
              class="mica-combobox-list"
              data-theme={theme}
              aria-label={label}
            >
              <Combobox.Viewport>
                {#snippet child({ props })}
                  <div {...props} class="mica-combobox-viewport">
                    {#each shown as { item: option, match } (option.index)}
                      <Combobox.Item
                        value={String(option.index)}
                        label={option.label}
                        disabled={option.disabled}
                      >
                        {#snippet child({ props, selected: isSelected })}
                          <div {...props} class="mica-combobox-option">
                            {#if icon}{@render icon(option)}{/if}
                            <span class="mica-combobox-label">
                              <Highlight
                                text={option.label}
                                ranges={match.ranges.filter(
                                  ([start]) => start < option.label.length,
                                )}
                              />
                            </span>
                            {#if option.hint}
                              <span class="mica-combobox-hint">
                                {option.hint}
                              </span>
                            {/if}
                            {#if isSelected}
                              <Icon name="check" class="mica-combobox-check" />
                            {/if}
                          </div>
                        {/snippet}
                      </Combobox.Item>
                    {/each}
                    {#if canCreate}
                      <Combobox.Item
                        value={CREATE}
                        label={words.create(query.trim())}
                      >
                        {#snippet child({ props })}
                          <div {...props} class="mica-combobox-option create">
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
                            <span class="mica-combobox-label">
                              {words.create(query.trim())}
                            </span>
                          </div>
                        {/snippet}
                      </Combobox.Item>
                    {/if}
                    {#if shown.length === 0 && !canCreate}
                      <div class="mica-combobox-empty">{words.empty}</div>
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
{/snippet}

{#if labelShown}
  <Field {label} id={inputId} class="mica-combobox-field">
    {#snippet children()}{@render control()}{/snippet}
  </Field>
{:else}
  {@render control()}
{/if}

<style>
  @layer mica {
    .mica-combobox {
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
    .mica-combobox:hover:not(.disabled) {
      border-color: var(--mica-line-hover);
    }
    .mica-combobox:focus-within {
      border-color: var(--mica-line-hover);
      box-shadow: var(--mica-focus-field);
    }
    .disabled {
      opacity: var(--mica-disabled-opacity);
    }
    .mica-combobox-lead {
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
    .mica-combobox :global(.mica-combobox-chevron) {
      color: var(--mica-text-3);
      pointer-events: none;
    }

    .mica-combobox-layer {
      z-index: var(--mica-z-popover) !important;
    }
    .mica-combobox-list {
      min-width: max(
        var(--mica-combobox-min-width),
        var(--bits-combobox-anchor-width)
      );
      max-width: min(
        var(--mica-combobox-max-width),
        calc(100vw - var(--mica-space-4))
      );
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
    .mica-combobox-list[data-state="open"] {
      animation: enter var(--mica-duration-base) var(--mica-ease);
    }
    .mica-combobox-list[data-state="closed"] {
      animation: leave var(--mica-duration-fast) var(--mica-ease-in);
    }
    .mica-combobox-viewport {
      max-height: min(
        var(--mica-combobox-max-height),
        var(--bits-combobox-content-available-height)
      );
      overflow-y: auto;
    }
    .mica-combobox-option {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      height: var(--mica-row);
      padding: 0 6px 0 var(--mica-space-3);
      border-radius: var(--mica-radius-xs);
      white-space: nowrap;
      cursor: default;
      outline: none;
    }
    .mica-combobox-option[data-highlighted] {
      background: var(--mica-muted);
    }
    .mica-combobox-option[data-disabled] {
      color: var(--mica-text-disabled);
    }
    .create {
      color: var(--mica-text-2);
    }
    .mica-combobox-label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mica-combobox-hint {
      flex: none;
      color: var(--mica-text-3);
      font-size: var(--mica-font-size-xs);
    }
    .mica-combobox-empty {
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
  }
</style>
