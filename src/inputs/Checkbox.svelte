<script lang="ts">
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

<label class={["mica-checkbox", shape, size, className]} class:bare={!children}>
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
        <Icon name={some ? "minus" : "check"} size={size === "sm" ? 10 : 12} />
      </button>
    {/snippet}
  </Checkbox.Root>
  {#if children}<span class="mica-checkbox-text">
      {@render children()}
    </span>{/if}
</label>

<style>
  @layer mica {
    .mica-checkbox {
      position: relative;
      display: inline-flex;
      align-items: flex-start;
      gap: 10px;
      color: var(--mica-text);
      font: var(--mica-type-body);
      cursor: pointer;
    }
    .mica-checkbox-box {
      display: grid;
      flex: none;
      place-items: center;
      width: var(--mica-check-md);
      height: var(--mica-check-md);
      margin: 0;
      padding: 2px;
      border: var(--mica-line-width) solid var(--mica-line-strong);
      border-radius: var(--mica-radius-sm);
      background: var(--mica-surface);
      color: var(--mica-on-accent);
      cursor: inherit;
      transition:
        background-color var(--mica-duration-fast) var(--mica-ease),
        border-color var(--mica-duration-fast) var(--mica-ease),
        transform var(--mica-duration-fast) var(--mica-ease);
    }
    /* Line the box up with the first line of text. */
    .mica-checkbox:not(.bare) .mica-checkbox-box {
      margin-top: 0;
    }
    .round .mica-checkbox-box {
      border-radius: 50%;
    }
    .sm .mica-checkbox-box {
      width: var(--mica-check-sm);
      height: var(--mica-check-sm);
      padding: 1px;
      border-radius: var(--mica-radius-xs);
    }
    .sm.round .mica-checkbox-box {
      border-radius: 50%;
    }
    .sm {
      gap: var(--mica-space-2);
      font: var(--mica-type-small);
    }
    .mica-checkbox-box :global(.mica-icon) {
      opacity: 0;
      transform: scale(0.7);
      transition:
        opacity var(--mica-duration-fast) var(--mica-ease),
        transform var(--mica-duration-fast) var(--mica-ease-out);
    }
    .mica-checkbox:hover .mica-checkbox-box:not(:disabled, .on) {
      border-color: var(--mica-line-hover);
    }
    .mica-checkbox-box:active:not(:disabled) {
      transform: scale(var(--mica-press-scale));
    }
    .mica-checkbox-box.on {
      border-color: var(--mica-accent);
      background: var(--mica-accent);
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
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .round:has(.mica-checkbox-box[data-state="checked"]) .mica-checkbox-text {
      color: var(--mica-text-3);
      text-decoration: line-through;
    }
  }
</style>
