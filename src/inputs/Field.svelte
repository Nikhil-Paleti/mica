<script lang="ts" module>
  export interface FieldControl {
    /** Put on the control so the label points at it (skip in a group). */
    id: string;
    /** The label element's id, for `aria-labelledby`. */
    labelId: string;
    /** The note's id when there is help or an error, for `aria-describedby`. */
    describedBy: string | undefined;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** Visible label. Also names the control or group for screen readers. */
    label: string;
    /** Hide the label visually; it still names the control. */
    hideLabel?: boolean;
    /** Help under the control. */
    description?: string;
    /** Error under the control; replaces the description while set. */
    error?: string;
    /** Adds a red asterisk after the label. */
    required?: boolean;
    /**
     * How the label names the control. `label` (default): a `<label for>` for
     * one control. `group`: several controls that share the label (toggle
     * buttons, checkboxes) are wrapped in `role="group"` named by it. `text`:
     * a plain visible label; the control names itself with
     * `aria-labelledby={labelId}` (a radiogroup, a listbox).
     */
    mode?: "label" | "group" | "text";
    /** Label on the left and the control on the right, as in a settings row or a properties panel. */
    inline?: boolean;
    /**
     * With `inline`: the label column's width, any CSS length ("96px",
     * "8rem"). Give every row of a panel the same value so their controls line
     * up. Default: a third of the row, at least 6rem.
     */
    labelWidth?: string;
    /** Id for the control. Generated when left out. */
    id?: string;
    /** The control. It gets the ids it needs. */
    children: Snippet<[FieldControl]>;
    class?: string;
  }

  let {
    label,
    hideLabel = false,
    description,
    error,
    required = false,
    mode = "label",
    inline = false,
    labelWidth,
    id: givenId,
    children,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
  const id = $derived(givenId ?? `${uid}-control`);
  const labelId = `${uid}-label`;
  const noteId = `${uid}-note`;
  const note = $derived(error || description);
  const group = $derived(mode === "group");
  const control: FieldControl = $derived({
    id,
    labelId,
    describedBy: note ? noteId : undefined,
  });
</script>

{#snippet text()}
  {label}{#if required}<span class="required" aria-hidden="true">*</span>{/if}
{/snippet}

<div
  class="mica-field {className}"
  class:inline
  class:invalid={!!error}
  role={group ? "group" : undefined}
  aria-labelledby={group ? labelId : undefined}
  aria-describedby={group && note ? noteId : undefined}
  style:--label-width={inline ? labelWidth : undefined}
>
  {#if mode !== "label"}
    <span id={labelId} class="label" class:hidden={hideLabel}>
      {@render text()}
    </span>
  {:else}
    <label id={labelId} for={id} class="label" class:hidden={hideLabel}>
      {@render text()}
    </label>
  {/if}
  <div class="control">{@render children(control)}</div>
  {#if note}
    <p id={noteId} class="note" class:error={!!error}>{note}</p>
  {/if}
</div>

<style>
  .mica-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .inline {
    display: grid;
    grid-template-columns: minmax(6rem, 1fr) minmax(0, 2fr);
  }
  .inline[style*="--label-width"] {
    grid-template-columns: var(--label-width) minmax(0, 1fr);
    align-items: center;
    gap: var(--mica-space-1) var(--mica-space-3);
  }
  .inline .note {
    grid-column: 2;
  }
  .label {
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
    color: var(--mica-text-2);
  }
  .inline .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
  .control {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-1);
    min-width: 0;
  }
  .note {
    margin: 0;
    font: var(--mica-type-small);
    color: var(--mica-text-3);
  }
  .note.error {
    color: var(--mica-danger-text);
  }
</style>
