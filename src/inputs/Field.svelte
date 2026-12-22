<script lang="ts" module>
  export interface FieldControl {
    /** Put on the control so the label points at it (skip in a group). */
    id: string;
    /** The label element's id, for `aria-labelledby`. */
    labelId: string;
    /** The note's id when there is help or an error, for `aria-describedby`. */
    describedBy: string | undefined;
  }

  /** Joins id lists for `aria-describedby` and the like; undefined when empty. */
  export const joinIds = (...ids: (string | null | undefined)[]) =>
    ids.filter(Boolean).join(" ") || undefined;
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  // `id` is the control's, not the root's.
  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "id"
  > & {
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
    /** Label on the left and the control on the right, as in a settings row or a properties panel. The label lines up with the first row when the controls wrap. */
    inline?: boolean;
    /**
     * With `inline`: the label column's width, any CSS length ("96px",
     * "8rem"). Give every row of a panel the same value so their controls line
     * up. Default: a third of the row, at least 6rem.
     */
    labelWidth?: string;
    /** Id for the control. Generated when left out. In `group` mode the group is the control, so it goes on the root. */
    id?: string;
    /** The control. It gets the ids it needs. */
    children: Snippet<[FieldControl]>;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  };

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
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  /** A label inside a field keeps the field at least as wide as itself. */
  let labelRoom = $state(0);

  const uid = $props.id();
  const group = $derived(mode === "group");
  const id = $derived((group ? undefined : givenId) ?? `${uid}-control`);
  const labelId = `${uid}-label`;
  const noteId = `${uid}-note`;
  const note = $derived(error || description);
  const control: FieldControl = $derived({
    id,
    labelId,
    describedBy: note ? noteId : undefined,
  });
</script>

{#snippet text()}
  {label}{#if required}<span class="mica-field-required" aria-hidden="true">
      *
    </span>{/if}
{/snippet}

<div
  {...rest}
  bind:this={ref}
  id={group ? givenId : undefined}
  class={["mica-field", className]}
  class:inline
  class:invalid={!!error}
  role={group ? "group" : rest.role}
  aria-labelledby={joinIds(
    group ? labelId : undefined,
    rest["aria-labelledby"],
  )}
  aria-describedby={joinIds(
    group && note ? noteId : undefined,
    rest["aria-describedby"],
  )}
  style:--label-width={inline ? labelWidth : undefined}
  style:--label-room="{labelRoom}px"
>
  {#if mode !== "label"}
    <span
      id={labelId}
      class="mica-field-label"
      class:mica-visually-hidden={hideLabel}
      bind:offsetWidth={labelRoom}
    >
      {@render text()}
    </span>
  {:else}
    <label
      id={labelId}
      for={id}
      class="mica-field-label"
      class:mica-visually-hidden={hideLabel}
      bind:offsetWidth={labelRoom}
    >
      {@render text()}
    </label>
  {/if}
  <div class="mica-field-control">{@render children(control)}</div>
  {#if note}
    <p id={noteId} class="mica-field-note" class:error={!!error}>{note}</p>
  {/if}
</div>

<style>
  @layer mica {
    .mica-field {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-1);
      min-width: 0;
    }
    /* The label sits on the middle of the control's first row, with or
       without a labelWidth, so it stays beside the first control when the
       controls wrap onto more rows. --row is that row's height: the
       first control's size (sm, md or lg), md when it has none; a text
       field's is Material's 56, 40 at sm. */
    .inline {
      --row: var(--mica-control-md);
      display: grid;
      grid-template-columns: minmax(6rem, 1fr) minmax(0, 2fr);
      align-items: center;
      gap: var(--mica-space-1) var(--mica-space-3);
    }
    .inline:has(> .mica-field-control > :global(:first-child.sm)) {
      --row: var(--mica-control-sm);
    }
    .inline:has(> .mica-field-control > :global(:first-child.lg)) {
      --row: var(--mica-control-lg);
    }
    .inline:has(
      > .mica-field-control
        > :global(
          :first-child:is(
            .mica-text-field-box,
            .mica-tag-field-box,
            .mica-select,
            .mica-combobox
          )
        )
    ) {
      --row: var(--mica-field-height);
    }
    .inline:has(
      > .mica-field-control
        > :global(
          :first-child.sm:is(
              .mica-text-field-box,
              .mica-tag-field-box,
              .mica-select,
              .mica-combobox
            )
        )
    ) {
      --row: var(--mica-control-md);
    }
    .inline[style*="--label-width"] {
      grid-template-columns: var(--label-width) minmax(0, 1fr);
    }
    .inline .mica-field-note {
      grid-column: 2;
    }
    /* Above a control, or beside it when inline: label-large in
       on-surface-variant. */
    .mica-field-label {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
    }
    .mica-field.invalid > .mica-field-label {
      color: var(--mica-error);
    }
    .mica-field:not(.inline) > .mica-field-label {
      margin-bottom: var(--mica-space-1);
    }
    .inline .mica-field-label {
      align-self: start;
      overflow: hidden;
      line-height: var(--row);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* In a full-height text field the label sits inside, as Material's does:
       small above the text, or in its place while there is none. Small and
       quiet fields have no room for it. */
    .mica-field:not(.inline):has(
        > .mica-field-label:not(.mica-visually-hidden)
          + .mica-field-control
          > :global(.mica-field-box:not(.sm, .quiet))
      ) {
      --label-start: var(--mica-space-4);
      --label-end: var(--mica-space-4);
      --field-lift: var(--mica-space-4);
      position: relative;

      &:has(:global(.mica-field-lead)) {
        --label-start: 56px;
      }
      &:has(:global(:is(.mica-select, .mica-combobox))) {
        --label-end: 56px;
      }
      & > .mica-field-label {
        position: absolute;
        z-index: 1;
        top: var(--mica-space-2);
        left: var(--label-start);
        margin: 0;
        font: var(--mica-type-body-small);
        letter-spacing: var(--mica-tracking-body-small);
        white-space: nowrap;
        pointer-events: none;
        transition:
          top var(--mica-duration-short3) var(--mica-easing-standard),
          font-size var(--mica-duration-short3) var(--mica-easing-standard);
      }
      &:has(:global(.mica-field-box :disabled, .mica-field-box:disabled))
        > .mica-field-label {
        color: color-mix(
          in srgb,
          var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
          transparent
        );
      }
      &:has(:global([placeholder=" "]:placeholder-shown:not(:focus)))
        > .mica-field-label {
        top: var(--mica-space-4);
        font: var(--mica-type-body-large);
        letter-spacing: var(--mica-tracking-body-large);
      }
      & :global(.mica-field-box) {
        min-width: calc(
          var(--label-room) + var(--label-start) + var(--label-end)
        );
      }
    }
    .mica-field-required {
      margin-left: 2px;
      color: var(--mica-error);
    }
    .mica-field-control {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mica-space-1);
      min-width: 0;
    }
    /* Material's supporting text: body-small in on-surface-variant, error
       in error, and in line with a text field's text. */
    .mica-field-note {
      margin: 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
    .mica-field-control:has(> :global(.mica-field-box)) + .mica-field-note {
      margin: -2px var(--mica-space-4) 0;
    }
    .mica-field-control:has(> :global(.mica-field-box.sm)) + .mica-field-note {
      margin-inline: var(--mica-space-3);
    }
    .mica-field-note.error {
      color: var(--mica-error);
    }
  }
</style>
