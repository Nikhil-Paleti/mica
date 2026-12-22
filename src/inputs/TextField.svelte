<script lang="ts">
  import type { Snippet } from "svelte";
  import type {
    ClassValue,
    HTMLInputAttributes,
    HTMLTextareaAttributes,
  } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import { splitMarks, type TextMark } from "../utils/marks";
  import Field, { joinIds } from "./Field.svelte";

  type Common = {
    /** Visible label above the field. Also names it for screen readers. */
    label: string;
    /** Hide the label visually (e.g. a search box in a toolbar); it still names the field. */
    hideLabel?: boolean;
    /** Help text under the field. */
    description?: string;
    /** Error under the field; marks it invalid. Replaces the description while set. */
    error?: string;
    /** Marks the field invalid with no message of its own, when the message shows elsewhere (a `Field` around it). */
    invalid?: boolean;
    size?: "sm" | "md" | "lg";
    /** Typed text in Google Sans Code, for ids, keys, codes and short prefixes. */
    mono?: boolean;
    /**
     * Reads as plain text, in the size and weight of the text around it, until
     * the pointer or the focus is on it: a page's title, an item in a list.
     */
    quiet?: boolean;
    /** Icon inside the field, on the left. */
    icon?: Snippet;
    /** Content inside the field, on the right, e.g. a unit or a clear button. */
    end?: Snippet;
    value?: string;
    /** Colours parts of the text as it's typed: marks, or a function from the value to marks (see `findMarks`). */
    highlight?: TextMark[] | ((value: string) => TextMark[]);
    /** The input or textarea element, for focusing, selecting or measuring it: `bind:ref`. */
    ref?: HTMLInputElement | HTMLTextAreaElement | null;
    class?: ClassValue;
  };
  type Props = Common &
    (
      | ({ multiline?: false; grow?: never } & Omit<
          HTMLInputAttributes,
          "size" | "value" | "class" | "children"
        >)
      | ({
          multiline: true;
          /**
           * With `multiline`: starts at one row and grows with its text,
           * which wraps instead of being cut off. Enter still starts a new
           * row; for a title, take it in `onkeydown`.
           */
          grow?: boolean;
        } & Omit<HTMLTextareaAttributes, "value" | "class" | "children">)
    );

  let {
    label,
    hideLabel = false,
    description,
    error,
    invalid = false,
    size = "md",
    mono = false,
    quiet = false,
    icon,
    end,
    value = $bindable(""),
    highlight,
    ref = $bindable(null),
    multiline = false,
    grow = false,
    class: className,
    id: givenId,
    ...rest
  }: Props = $props();

  const bad = $derived(!!error || invalid);

  // The copy of the text under the field: colored, or the size it grows to.
  const runs = $derived.by(() => {
    if (!highlight && !grow) return undefined;
    const text = value ?? "";
    if (!highlight)
      return [{ text: text || rest.placeholder || "", mark: undefined }];
    return splitMarks(
      text,
      typeof highlight === "function" ? highlight(text) : highlight,
    );
  });

  let mirror = $state<HTMLElement>();

  // Keep the coloured copy under the text as the field scrolls or the caret moves.
  $effect(() => {
    const el = ref;
    const copy = mirror;
    if (!el || !copy) return;
    const sync = () => {
      copy.scrollLeft = el.scrollLeft;
      copy.scrollTop = el.scrollTop;
    };
    const events = ["scroll", "input", "keyup", "pointerup", "select"];
    for (const name of events) el.addEventListener(name, sync);
    return () => {
      for (const name of events) el.removeEventListener(name, sync);
    };
  });
</script>

<Field
  {label}
  {hideLabel}
  {description}
  {error}
  required={!!rest.required}
  id={givenId ?? undefined}
  class={["mica-text-field", size, className, bad && "invalid"]}
>
  {#snippet children({ id, describedBy })}
    <div
      class="mica-text-field-box {size}"
      class:multiline
      class:mono
      class:quiet
      class:grow
      class:invalid={bad}
    >
      {#if icon}<span class="mica-text-field-icon" aria-hidden="true">
          {@render icon()}
        </span>{/if}
      <div class="mica-text-field-ink" class:marked={!!highlight}>
        {#if runs}
          <!-- One span holds the runs: as flex items of their own, the spaces between marks would be dropped. -->
          <!-- prettier-ignore -->
          <div class="mica-text-field-mirror" bind:this={mirror} aria-hidden="true"><span class="mica-text-field-runs">{#each runs as run, index (index)}{#if run.mark}<span
                  class="mica-text-field-mark"
                  data-kind={run.mark.kind}
                  style:--hue={colorValue(run.mark.color)}>{run.text}</span
                >{:else}{run.text}{/if}{/each}{multiline ? "\u200b" : ""}</span></div>
        {/if}
        {#if multiline}
          <textarea
            rows={3}
            {...rest as HTMLTextareaAttributes}
            {id}
            bind:value
            aria-invalid={bad ? true : undefined}
            aria-describedby={joinIds(describedBy, rest["aria-describedby"])}
            bind:this={ref}></textarea>
        {:else}
          <input
            type="text"
            {...rest as HTMLInputAttributes}
            {id}
            bind:value
            aria-invalid={bad ? true : undefined}
            aria-describedby={joinIds(describedBy, rest["aria-describedby"])}
            bind:this={ref}
          />
        {/if}
      </div>
      {#if end}<span class="mica-text-field-end">{@render end()}</span>{/if}
    </div>
  {/snippet}
</Field>

<style>
  @layer mica {
    /* Material 3's outlined text field: 56 high (40 at sm), extra-small
       corners, a 1px outline that turns on-surface under the pointer and
       2px primary with focus (error when invalid), body-large text, 24px
       icons in on-surface-variant. */
    .mica-text-field-box {
      display: flex;
      flex: 1 1 100%;
      min-width: 0;
      align-items: center;
      gap: var(--mica-space-3);
      height: var(--mica-field-height);
      padding: 0 var(--mica-space-4);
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
    .mica-text-field-box:has(> .mica-text-field-icon) {
      padding-left: var(--mica-space-3);
    }
    .mica-text-field-box.sm {
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-3);
      gap: var(--mica-space-2);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-text-field-box.sm:has(> .mica-text-field-icon) {
      padding-left: var(--mica-space-2);
    }
    .mica-text-field-box.multiline {
      align-items: flex-start;
      height: auto;
      padding-top: var(--mica-space-4);
      padding-bottom: var(--mica-space-4);
    }
    .mica-text-field-box.sm.multiline {
      padding-top: var(--mica-space-2);
      padding-bottom: var(--mica-space-2);
    }
    .mica-text-field-box:hover {
      border-color: var(--mica-on-surface);
    }
    .mica-text-field-box:focus-within {
      border-color: var(--mica-primary);
      box-shadow: var(--mica-focus-field);
    }
    .mica-text-field-box.invalid {
      border-color: var(--mica-error);
    }
    .mica-text-field-box.invalid:focus-within {
      box-shadow: 0 0 0 var(--mica-line-width) var(--mica-error);
    }
    .mica-text-field-box:has(:disabled) {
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
    .mica-text-field-box:has(:disabled) :is(input, textarea)::placeholder,
    .mica-text-field-box:has(:disabled) .mica-text-field-icon,
    .mica-text-field-box:has(:disabled) .mica-text-field-end {
      color: inherit;
    }

    .mica-text-field-ink {
      position: relative;
      display: flex;
      flex: 1;
      align-self: stretch;
      min-width: 0;
    }
    .multiline .mica-text-field-ink {
      align-self: auto;
    }
    .mica-text-field-mirror {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      overflow: hidden;
      white-space: pre;
      color: var(--mica-on-surface);
      pointer-events: none;
    }
    .multiline .mica-text-field-mirror {
      display: block;
      white-space: pre-wrap;
      overflow-wrap: break-word;
    }
    .mica-text-field-mark {
      --hue: var(--mica-primary);
      border-radius: var(--mica-shape-extra-small);
      background: color-mix(in srgb, var(--hue) 14%, transparent);
      color: var(--hue);
      font-weight: var(--mica-weight-medium);
    }
    /* The real text is drawn by the mirror; the field keeps the caret. */
    .marked input,
    .marked textarea {
      position: relative;
      color: transparent;
      caret-color: var(--mica-on-surface);
    }
    .marked input::selection,
    .marked textarea::selection {
      color: transparent;
      background: var(--mica-secondary-container);
    }

    /* Its copy of the text takes the room, and the field covers it. */
    .grow .mica-text-field-ink {
      flex-wrap: wrap;
      min-height: 1lh;
    }
    .grow .mica-text-field-mirror {
      position: static;
      flex: 1;
      min-width: 0;
    }
    .grow .mica-text-field-ink:not(.marked) .mica-text-field-mirror {
      visibility: hidden;
    }
    .grow textarea {
      position: absolute;
      inset: 0;
      min-height: 0;
      overflow: hidden;
      resize: none;
    }

    /* Quiet: the text of whatever holds it, lined up with it, and a state
       layer under the pointer in place of the outline. */
    .mica-text-field-box.quiet.quiet {
      height: auto;
      margin: 0 calc(-1 * var(--mica-space-2));
      padding: var(--mica-space-1) calc(var(--mica-space-2) - 1px);
      border-color: transparent;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
    }
    .mica-text-field-box.quiet:hover:not(:focus-within, :has(:disabled)) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .mica-text-field-box.quiet:focus-within {
      border-color: var(--mica-primary);
    }
    .mica-text-field-box.quiet.invalid {
      border-color: var(--mica-error);
    }

    .mono {
      font-family: var(--mica-font-mono);
    }

    input,
    textarea {
      flex: 1;
      min-width: 0;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: inherit;
      font: inherit;
      letter-spacing: inherit;
    }
    textarea {
      min-height: calc(3 * 1.5em);
      resize: vertical;
    }
    input::placeholder,
    textarea::placeholder {
      color: var(--mica-on-surface-variant);
    }
    input:disabled,
    textarea:disabled {
      opacity: 1;
      cursor: not-allowed;
    }

    /* The browser's own x on a type="search" field, drawn as the close icon:
       24px (20 at sm), and no taller than the text of a quiet field. The
       browser still shows it and clears the field. */
    input::-webkit-search-cancel-button {
      appearance: none;
      width: min(var(--mica-icon-xl), 1lh);
      height: min(var(--mica-icon-xl), 1lh);
      margin: auto 0 auto var(--mica-space-1);
      background: var(--mica-on-surface-variant);
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'%3E%3Cpath d='m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z'/%3E%3C/svg%3E")
        center / contain no-repeat;
      cursor: pointer;
    }
    input:read-only::-webkit-search-cancel-button {
      display: none;
    }
    @media (forced-colors: active) {
      input::-webkit-search-cancel-button {
        background: ButtonText;
      }
    }

    /* An Icon left at its default size takes Material's 24 (20 at sm). */
    .mica-text-field-icon {
      --mica-icon-md: var(--mica-icon-xl);
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      color: var(--mica-on-surface-variant);
    }
    .sm .mica-text-field-icon {
      --mica-icon-md: var(--mica-icon-lg);
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
    }
    .mica-text-field-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-text-field-end {
      display: inline-flex;
      flex: none;
      align-items: center;
      color: var(--mica-on-surface-variant);
    }
    /* iOS zooms the page into fields with text under 16px. */
    @media (pointer: coarse) {
      .mica-text-field-mirror,
      input,
      textarea {
        font-size: max(var(--mica-font-size-touch), 1em);
      }
    }
  }
</style>
