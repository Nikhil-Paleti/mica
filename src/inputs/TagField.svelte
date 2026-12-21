<script lang="ts" module>
  /** The words a TagField says of its own. Pass any of them in `labels`. */
  export interface TagFieldLabels {
    /** Said when values are added. */
    added: (values: string[]) => string;
    /** Said when a value is removed. */
    removed: (value: string) => string;
    /** Name of a tag's remove button. */
    remove: (value: string) => string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import { withLabels } from "../utils/locale";
  import { tick } from "svelte";
  import Badge, { type BadgeColor } from "../display/Badge.svelte";
  import type { ClassValue, HTMLInputAttributes } from "svelte/elements";
  import Field, { joinIds } from "./Field.svelte";

  type Props = Omit<
    HTMLInputAttributes,
    "class" | "children" | "size" | "value" | "onchange"
  > & {
    /** Visible label above the field. Also names it and its list for screen readers. */
    label: string;
    hideLabel?: boolean;
    /** The values, in order. Bindable. */
    values?: string[];
    /** An example of one value, never the label. */
    placeholder?: string;
    /** Help under the field: say how to add one ("Press Enter after each term"). */
    description?: string;
    /** Replaces the description and marks the field invalid. */
    error?: string;
    /** Tidy a value before it's added, e.g. `(v) => v.toLowerCase()`. Return "" to refuse it. */
    normalize?: (value: string) => string;
    /** Called with the new list after each change. */
    onchange?: (values: string[]) => void;
    /** Hue of the tags. Default gray. */
    color?: BadgeColor | (string & {});
    /** Set the tags in Google Sans Code, for codes, keys and times. */
    mono?: boolean;
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    /**
     * Its own words, for another language; each one left out stays English.
     * `added`: (values) => `Added ${values.join(", ")}`; `removed`: (value) =>
     * `Removed ${value}`; `remove`: (value) => `Remove ${value}`.
     */
    labels?: Partial<TagFieldLabels>;
    /** The text input, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLInputElement | null;
    class?: ClassValue;
  };

  let {
    label,
    hideLabel = false,
    values = $bindable([]),
    placeholder,
    description,
    error,
    normalize = (value) => value,
    onchange,
    color = "gray",
    mono = false,
    size = "md",
    disabled = false,
    labels,
    ref = $bindable(null),
    class: className,
    id: givenId,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<TagFieldLabels>(
      {
        added: (values) => `Added ${values.join(", ")}`,
        removed: (value) => `Removed ${value}`,
        remove: (value) => `Remove ${value}`,
      },
      labels,
    ),
  );

  let draft = $state("");
  let list = $state<HTMLElement | null>(null);
  /** What changed last, for screen readers. */
  let said = $state("");

  function set(next: string[]) {
    values = next;
    onchange?.(next);
  }

  /** Adds each piece that isn't empty or already there (case aside). */
  function add(pieces: string[]) {
    const next = [...values];
    const added: string[] = [];
    for (const piece of pieces) {
      const value = normalize(piece.trim()).trim();
      if (!value) continue;
      if (next.some((v) => v.toLowerCase() === value.toLowerCase())) continue;
      next.push(value);
      added.push(value);
    }
    if (added.length) {
      set(next);
      said = words.added(added);
    }
  }

  function commit() {
    if (!draft.trim()) return;
    add([draft]);
    draft = "";
  }

  async function remove(index: number) {
    const value = values[index];
    if (value === undefined) return;
    set(values.filter((_, i) => i !== index));
    said = words.removed(value);
    await tick();
    // Focus the tag before it, or the field when none is left before it.
    const buttons = list?.querySelectorAll<HTMLButtonElement>("button");
    const before = index > 0 ? buttons?.[index - 1] : undefined;
    (before ?? ref)?.focus();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter" || event.key === ",") {
      if (!draft.trim()) return;
      event.preventDefault();
      commit();
    } else if (
      event.key === "Backspace" &&
      draft === "" &&
      values.length &&
      ref?.selectionStart === 0
    ) {
      // Step onto the last tag; a second Backspace there removes it.
      event.preventDefault();
      list?.querySelector<HTMLButtonElement>("li:last-child button")?.focus();
    }
  }

  /** Text pasted or typed with commas becomes several tags at once. */
  function oninput() {
    if (!draft.includes(",")) return;
    const parts = draft.split(",");
    draft = parts.pop() ?? "";
    add(parts);
  }

  function onTagKey(event: KeyboardEvent, index: number) {
    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      remove(index);
    } else if (event.key === "ArrowRight" && index === values.length - 1) {
      event.preventDefault();
      ref?.focus();
    }
  }
</script>

<Field
  {label}
  {hideLabel}
  {description}
  {error}
  id={givenId ?? undefined}
  class={["mica-tag-field", size, className, disabled && "disabled"]}
>
  {#snippet children({ id, describedBy })}
    <!-- A click on the box's empty space goes to the field; keys are the input's own. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div
      class="mica-tag-field-box {size}"
      class:invalid={!!error}
      class:disabled
      onclick={(event) => {
        if (event.target === event.currentTarget) ref?.focus();
      }}
    >
      {#if values.length}
        <!-- display: contents drops the list role in Safari, so it's said again. -->
        <!-- svelte-ignore a11y_no_redundant_roles -->
        <ul
          class="mica-tag-field-tags"
          role="list"
          aria-label={label}
          bind:this={list}
        >
          {#each values as value, index (value)}
            <!-- Backspace or Delete on a tag's remove button removes it. -->
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <li onkeydown={(event) => onTagKey(event, index)}>
              <Badge
                variant="soft"
                {color}
                {mono}
                size={size === "sm" ? "sm" : "md"}
                removeLabel={words.remove(value)}
                onremove={disabled ? undefined : () => remove(index)}
              >
                {value}
              </Badge>
            </li>
          {/each}
        </ul>
      {/if}
      <input
        {...rest}
        {id}
        type="text"
        bind:this={ref}
        bind:value={draft}
        {placeholder}
        {disabled}
        enterkeyhint="done"
        autocomplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={joinIds(describedBy, rest["aria-describedby"])}
        onkeydown={(event) => {
          rest.onkeydown?.(event);
          onkeydown(event);
        }}
        oninput={(event) => {
          rest.oninput?.(event);
          oninput();
        }}
        onblur={(event) => {
          rest.onblur?.(event);
          commit();
        }}
      />
    </div>
    <span class="mica-visually-hidden" role="status">{said}</span>
  {/snippet}
</Field>

<style>
  @layer mica {
    /* Material 3's outlined text field holding input chips: at least 56 high
       (40 at sm), extra-small corners, a 1px outline that turns on-surface
       under the pointer and 2px primary with focus (error when invalid),
       body-large text. The input row is 30px, so one row of tags fills the
       field exactly. */
    .mica-tag-field-box {
      --input-row: calc(
        var(--mica-control-md) - 2 * var(--mica-space-1) - 2 *
          var(--mica-line-width)
      );
      display: flex;
      flex: 1 1 100%;
      min-width: 0;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mica-space-1);
      min-height: var(--mica-field-height);
      padding: var(--mica-space-3) var(--mica-space-4) var(--mica-space-3)
        var(--mica-space-3);
      border: var(--mica-line-width) solid var(--mica-outline);
      border-radius: var(--mica-shape-extra-small);
      background: transparent;
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      cursor: text;
      transition:
        border-color var(--mica-duration-short2) var(--mica-easing-standard),
        box-shadow var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-tag-field-box.sm {
      min-height: var(--mica-control-md);
      padding: var(--mica-space-1) var(--mica-space-3) var(--mica-space-1)
        var(--mica-space-2);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-tag-field-box:hover {
      border-color: var(--mica-on-surface);
    }
    .mica-tag-field-box:focus-within {
      border-color: var(--mica-primary);
      box-shadow: var(--mica-focus-field);
    }
    .mica-tag-field-box.invalid {
      border-color: var(--mica-error);
    }
    .mica-tag-field-box.invalid:focus-within {
      box-shadow: 0 0 0 var(--mica-line-width) var(--mica-error);
    }
    .mica-tag-field-box.disabled {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .mica-tag-field-tags {
      display: contents;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
    }
    input {
      flex: 1 0 6rem;
      min-width: 0;
      height: var(--input-row);
      padding: 0 0 0 var(--mica-space-1);
      border: 0;
      outline: none;
      background: none;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
    }
    @media (pointer: coarse) {
      input {
        font-size: max(var(--mica-font-size-touch), 1em);
      }
    }
    input::placeholder {
      color: var(--mica-on-surface-variant);
    }
  }
</style>
