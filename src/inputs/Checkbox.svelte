<script lang="ts">
  import "../utils/touch-target.css";
  import { Checkbox } from "bits-ui";
  import Icon from "../icons/Icon.svelte";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";

  type Props = Omit<
    HTMLButtonAttributes,
    "type" | "role" | "value" | "children" | "class" | "onchange"
  > & {
    /** Bindable. */
    checked?: boolean;
    /** Some but not all: shows a dash. Cleared by the next click. Bindable. */
    indeterminate?: boolean;
    /** Text beside the box. Without it, give `aria-label`. */
    children?: Snippet;
    /** round for to-dos and checklist items; square (default) for settings and selection. */
    shape?: "square" | "round";
    size?: "sm" | "md";
    /** Submitted with a form under `name` when checked. */
    name?: string;
    value?: string;
    required?: boolean;
    /** Called with the new state after a click or Space. */
    onchange?: (checked: boolean) => void;
    /** The checkbox's button, for focusing it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
    class?: ClassValue;
  };

  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    children,
    shape = "square",
    size = "md",
    name,
    value,
    required,
    disabled,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
</script>

<label
  class={["mica-checkbox", shape, size, className]}
  class:bare={!children}
  class:mica-touch-target={!children}
  class:mica-touch-row={!!children}
>
  <Checkbox.Root
    {...rest as Checkbox.RootProps}
    bind:ref
    bind:checked
    bind:indeterminate
    onCheckedChange={(next) => onchange?.(next)}
    {name}
    {value}
    {required}
    disabled={disabled ?? false}
  >
    {#snippet child({ props, checked: on, indeterminate: some })}
      <button {...props} class="mica-checkbox-box" class:on={on || some}>
        <Icon name={some ? "minus" : "check"} size={size === "sm" ? 16 : 18} />
      </button>
    {/snippet}
  </Checkbox.Root>
  {#if children}<span class="mica-checkbox-text">
      {@render children()}
    </span>{/if}
</label>

<style>
  @layer mica {
    /* Material 3's checkbox: an 18px box with 2px corners and a 2px
       on-surface-variant border; checked, a primary fill with an on-primary
       check. Hover and press show a 40px round state layer. */
    .mica-checkbox {
      --disabled: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      position: relative;
      display: inline-flex;
      align-items: flex-start;
      gap: var(--mica-space-3);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      cursor: pointer;
    }
    .mica-checkbox-box {
      --layer: var(--mica-on-surface);
      position: relative;
      display: grid;
      flex: none;
      place-items: center;
      width: var(--mica-checkbox);
      height: var(--mica-checkbox);
      /* Line the box up with the middle of the first line of text. */
      margin: 1px 0 0;
      padding: 0;
      border: var(--mica-line-width-strong) solid var(--mica-on-surface-variant);
      border-radius: calc(var(--mica-shape-extra-small) / 2);
      background: transparent;
      color: var(--mica-on-primary);
      cursor: inherit;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        border-color var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .bare .mica-checkbox-box {
      margin: 0;
    }
    /* The state layer: a 40px circle on the box's center. */
    .mica-checkbox-box::before {
      content: "";
      position: absolute;
      inset: calc(
        (var(--mica-checkbox) - var(--mica-control-md)) / 2 -
          var(--mica-line-width-strong)
      );
      border-radius: 50%;
      background: var(--layer);
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .mica-checkbox:hover .mica-checkbox-box:not(:disabled)::before {
      opacity: var(--mica-state-hover);
    }
    .mica-checkbox-box:active:not(:disabled)::before {
      opacity: var(--mica-state-pressed);
    }
    .round .mica-checkbox-box {
      border-radius: 50%;
    }
    .sm .mica-checkbox-box {
      width: var(--mica-check-sm);
      height: var(--mica-check-sm);
      margin-top: 2px;
    }
    .sm.bare .mica-checkbox-box {
      margin: 0;
    }
    .sm .mica-checkbox-box::before {
      inset: calc(
        (var(--mica-check-sm) - var(--mica-control-sm)) / 2 -
          var(--mica-line-width-strong)
      );
    }
    .sm {
      gap: var(--mica-space-2);
    }
    /* The glyph spans the whole box, border and all. */
    .mica-checkbox-box :global(.mica-icon) {
      margin: calc(-1 * var(--mica-line-width-strong));
      opacity: 0;
      transform: scale(0.7);
      transition:
        opacity var(--mica-duration-short2) var(--mica-easing-standard),
        transform var(--mica-duration-short2)
          var(--mica-easing-standard-decelerate);
    }
    .mica-checkbox:hover .mica-checkbox-box:not(:disabled, .on) {
      border-color: var(--mica-on-surface);
    }
    .mica-checkbox-box.on {
      --layer: var(--mica-primary);
      border-color: transparent;
      background: var(--mica-primary);
    }
    .mica-checkbox-box.on :global(.mica-icon) {
      opacity: 1;
      transform: none;
    }
    .mica-checkbox-box:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-checkbox:has(.mica-checkbox-box:disabled) {
      color: var(--disabled);
      cursor: not-allowed;
    }
    .mica-checkbox-box:disabled {
      opacity: 1;
      border-color: var(--disabled);
    }
    .mica-checkbox-box.on:disabled {
      border-color: transparent;
      background: var(--disabled);
      color: var(--mica-surface);
    }
    .round:has(.mica-checkbox-box[data-state="checked"]) .mica-checkbox-text {
      color: var(--mica-on-surface-variant);
      text-decoration: line-through;
    }
  }
</style>
