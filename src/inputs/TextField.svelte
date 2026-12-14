<script lang="ts">
  import type { Snippet } from "svelte";
  import type {
    HTMLInputAttributes,
    HTMLTextareaAttributes,
  } from "svelte/elements";
  import { colorValue } from "../foundations/color";
  import { splitMarks, type TextMark } from "../utils/marks";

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
    /** Icon inside the field, on the left. */
    icon?: Snippet;
    /** Content inside the field, on the right, e.g. a unit or a clear button. */
    end?: Snippet;
    value?: string;
    /** Colours parts of the text as it's typed: marks, or a function from the value to marks (see `findMarks`). */
    highlight?: TextMark[] | ((value: string) => TextMark[]);
    /** The input or textarea element, for focusing, selecting or measuring it: `bind:ref`. */
    ref?: HTMLInputElement | HTMLTextAreaElement | null;
    class?: string;
  };
  type Props = Common &
    (
      | ({ multiline?: false } & Omit<
          HTMLInputAttributes,
          "size" | "value" | "class" | "children"
        >)
      | ({ multiline: true } & Omit<
          HTMLTextareaAttributes,
          "value" | "class" | "children"
        >)
    );

  let {
    label,
    hideLabel = false,
    description,
    error,
    invalid = false,
    size = "md",
    icon,
    end,
    value = $bindable(""),
    highlight,
    ref = $bindable(null),
    multiline = false,
    class: className = "",
    id: givenId,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const id = $derived(givenId ?? `${uid}-field`);
  const noteId = `${uid}-note`;
  const note = $derived(error || description);

  const runs = $derived.by(() => {
    if (!highlight) return undefined;
    const text = value ?? "";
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

<div
  class="mica-text-field text-field {size} {className}"
  class:invalid={!!error || invalid}
>
  <label for={id} class="label" class:hidden={hideLabel}>
    {label}{#if rest.required}<span class="required" aria-hidden="true">
        *
      </span>{/if}
  </label>
  <div class="box" class:multiline>
    {#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
    <div class="ink" class:marked={!!runs}>
      {#if runs}
        <!-- prettier-ignore -->
        <div class="mirror" bind:this={mirror} aria-hidden="true">{#each runs as run, index (index)}{#if run.mark}<span
                class="mark"
                data-kind={run.mark.kind}
                style:--hue={colorValue(run.mark.color)}>{run.text}</span
              >{:else}{run.text}{/if}{/each}{multiline ? "\u200b" : ""}</div>
      {/if}
      {#if multiline}
        <textarea
          rows={3}
          {...rest as HTMLTextareaAttributes}
          {id}
          bind:value
          aria-invalid={error || invalid ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          bind:this={ref}></textarea>
      {:else}
        <input
          type="text"
          {...rest as HTMLInputAttributes}
          {id}
          bind:value
          aria-invalid={error || invalid ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          bind:this={ref}
        />
      {/if}
    </div>
    {#if end}<span class="end">{@render end()}</span>{/if}
  </div>
  {#if note}
    <p id={noteId} class="note" class:error={!!error}>{note}</p>
  {/if}
</div>

<style>
  .text-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .label {
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
    color: var(--mica-text-2);
  }
  .label.hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .required {
    margin-left: 2px;
    color: var(--mica-danger-text);
  }

  .box {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    height: var(--mica-control-md);
    padding: 0 10px;
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-radius: var(--mica-radius-md);
    background: var(--mica-surface);
    color: var(--mica-text);
    font-size: var(--mica-font-size-md);
    cursor: text;
    transition:
      border-color var(--mica-duration-fast) var(--mica-ease),
      box-shadow var(--mica-duration-fast) var(--mica-ease);
  }
  .sm .box {
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-sm);
    font-size: var(--mica-font-size-sm);
  }
  .lg .box {
    height: var(--mica-control-lg);
    padding: 0 var(--mica-space-3);
    border-radius: var(--mica-radius-lg);
    font-size: var(--mica-font-size-lg);
  }
  .box.multiline {
    align-items: flex-start;
    height: auto;
    padding-top: 6px;
    padding-bottom: 6px;
  }
  .box:hover {
    border-color: var(--mica-gray-7);
  }
  .box:focus-within {
    border-color: var(--mica-accent);
    box-shadow: 0 0 0 3px var(--mica-accent-soft);
  }
  .invalid .box {
    border-color: var(--mica-danger-solid);
  }
  .invalid .box:focus-within {
    box-shadow: 0 0 0 3px var(--mica-danger-soft);
  }
  .box:has(:disabled) {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }

  .ink {
    position: relative;
    display: flex;
    flex: 1;
    align-self: stretch;
    min-width: 0;
  }
  .multiline .ink {
    align-self: auto;
  }
  .mirror {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    overflow: hidden;
    white-space: pre;
    color: var(--mica-text);
    pointer-events: none;
  }
  .multiline .mirror {
    display: block;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    line-height: var(--mica-leading);
  }
  .mark {
    --hue: var(--mica-accent);
    border-radius: var(--mica-radius-xs);
    background: color-mix(in srgb, var(--hue) 14%, transparent);
    color: var(--hue);
    font-weight: var(--mica-weight-medium);
  }
  /* The real text is drawn by the mirror; the field keeps the caret. */
  .marked input,
  .marked textarea {
    position: relative;
    color: transparent;
    caret-color: var(--mica-text);
  }
  .marked input::selection,
  .marked textarea::selection {
    color: transparent;
    background: var(--mica-accent-soft);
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
  }
  textarea {
    min-height: calc(3 * 1.5em);
    line-height: var(--mica-leading);
    resize: vertical;
  }
  input::placeholder,
  textarea::placeholder {
    color: var(--mica-text-3);
  }
  input:disabled,
  textarea:disabled {
    cursor: not-allowed;
  }

  .icon {
    display: inline-flex;
    flex: none;
    width: var(--mica-icon-md);
    height: var(--mica-icon-md);
    color: var(--mica-text-3);
  }
  .sm .icon {
    width: var(--mica-icon-sm);
    height: var(--mica-icon-sm);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .end {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--mica-text-3);
    font-size: var(--mica-font-size-sm);
  }

  .note {
    margin: 0;
    font: var(--mica-type-small);
    color: var(--mica-text-3);
  }
  .note.error {
    color: var(--mica-danger-text);
  }
  /* iOS zooms the page into fields with text under 16px. */
  @media (pointer: coarse) {
    input,
    textarea {
      font-size: max(var(--mica-font-size-touch), 1em);
    }
  }
</style>
