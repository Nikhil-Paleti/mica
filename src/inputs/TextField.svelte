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
    mono = false,
    icon,
    end,
    value = $bindable(""),
    highlight,
    ref = $bindable(null),
    multiline = false,
    class: className,
    id: givenId,
    ...rest
  }: Props = $props();

  const bad = $derived(!!error || invalid);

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
      class:invalid={bad}
    >
      {#if icon}<span class="mica-text-field-icon" aria-hidden="true">
          {@render icon()}
        </span>{/if}
      <div class="mica-text-field-ink" class:marked={!!runs}>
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
    .mica-text-field-box {
      display: flex;
      flex: 1 1 100%;
      min-width: 0;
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
    .mica-text-field-box.sm {
      height: var(--mica-control-sm);
      padding: 0 var(--mica-space-2);
      border-radius: var(--mica-radius-sm);
      font-size: var(--mica-font-size-sm);
    }
    .mica-text-field-box.lg {
      height: var(--mica-control-lg);
      padding: 0 var(--mica-space-3);
      border-radius: var(--mica-radius-lg);
      font-size: var(--mica-font-size-lg);
    }
    .mica-text-field-box.multiline {
      align-items: flex-start;
      height: auto;
      padding-top: 6px;
      padding-bottom: 6px;
    }
    .mica-text-field-box:hover {
      border-color: var(--mica-gray-7);
    }
    .mica-text-field-box:focus-within {
      border-color: var(--mica-accent);
      box-shadow: 0 0 0 3px var(--mica-accent-soft);
    }
    .mica-text-field-box.invalid {
      border-color: var(--mica-danger-solid);
    }
    .mica-text-field-box.invalid:focus-within {
      box-shadow: 0 0 0 3px var(--mica-danger-soft);
    }
    .mica-text-field-box:has(:disabled) {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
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
      color: var(--mica-text);
      pointer-events: none;
    }
    .multiline .mica-text-field-mirror {
      display: block;
      white-space: pre-wrap;
      overflow-wrap: break-word;
      line-height: var(--mica-leading);
    }
    .mica-text-field-mark {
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

    .mica-text-field-icon {
      display: inline-flex;
      flex: none;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
      color: var(--mica-text-3);
    }
    .sm .mica-text-field-icon {
      width: var(--mica-icon-sm);
      height: var(--mica-icon-sm);
    }
    .mica-text-field-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-text-field-end {
      display: inline-flex;
      flex: none;
      align-items: center;
      color: var(--mica-text-3);
      font-size: var(--mica-font-size-sm);
    }
    /* iOS zooms the page into fields with text under 16px. */
    @media (pointer: coarse) {
      input,
      textarea {
        font-size: max(var(--mica-font-size-touch), 1em);
      }
    }
  }
</style>
