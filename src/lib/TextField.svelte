<script lang="ts">
  import type { Snippet } from "svelte";
  import type {
    HTMLInputAttributes,
    HTMLTextareaAttributes,
  } from "svelte/elements";

  type Common = {
    /** Visible label above the field. Also names it for screen readers. */
    label: string;
    /** Hide the label visually (e.g. a search box in a toolbar); it still names the field. */
    hideLabel?: boolean;
    /** Help text under the field. */
    description?: string;
    /** Error under the field; marks it invalid. Replaces the description while set. */
    error?: string;
    size?: "sm" | "md" | "lg";
    /** Icon inside the field, on the left. */
    icon?: Snippet;
    /** Content inside the field, on the right, e.g. a unit or a clear button. */
    end?: Snippet;
    value?: string;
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
    size = "md",
    icon,
    end,
    value = $bindable(""),
    multiline = false,
    class: className = "",
    id: givenId,
    ...rest
  }: Props = $props();

  const uid = $props.id();
  const id = $derived(givenId ?? `${uid}-field`);
  const noteId = `${uid}-note`;
  const note = $derived(error || description);
</script>

<div class="text-field {size} {className}" class:invalid={!!error}>
  <label for={id} class="label" class:hidden={hideLabel}>
    {label}{#if rest.required}<span class="required" aria-hidden="true">
        *
      </span>{/if}
  </label>
  <div class="box" class:multiline>
    {#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
    {#if multiline}
      <textarea
        rows={3}
        {...rest as HTMLTextareaAttributes}
        {id}
        bind:value
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}></textarea>
    {:else}
      <input
        type="text"
        {...rest as HTMLInputAttributes}
        {id}
        bind:value
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? noteId : undefined}
      />
    {/if}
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
