<script lang="ts">
  import { Checkbox } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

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
    class?: string;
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
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<label
  class="mica-checkbox checkbox {shape} {size} {className}"
  class:bare={!children}
>
  <Checkbox.Root
    bind:checked
    bind:indeterminate
    onCheckedChange={(next) => onchange?.(next)}
    {name}
    {value}
    {required}
    disabled={disabled ?? false}
  >
    {#snippet child({ props, checked: on, indeterminate: some })}
      <button {...rest} {...props} class="box" class:on={on || some}>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          {#if some}
            <path d="M4.5 8h7" />
          {:else}
            <path d="m4.2 8.3 2.5 2.4 5-5.4" />
          {/if}
        </svg>
      </button>
    {/snippet}
  </Checkbox.Root>
  {#if children}<span class="text">{@render children()}</span>{/if}
</label>

<style>
  .checkbox {
    position: relative;
    display: inline-flex;
    align-items: flex-start;
    gap: 10px;
    color: var(--mica-text);
    font: var(--mica-type-body);
    cursor: pointer;
  }
  .box {
    display: grid;
    flex: none;
    place-items: center;
    width: 20px;
    height: 20px;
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
  .checkbox:not(.bare) .box {
    margin-top: 0;
  }
  .round .box {
    border-radius: 50%;
  }
  .sm .box {
    width: 16px;
    height: 16px;
    padding: 1px;
    border-radius: var(--mica-radius-xs);
  }
  .sm.round .box {
    border-radius: 50%;
  }
  .sm {
    gap: var(--mica-space-2);
    font: var(--mica-type-small);
  }
  svg {
    width: 100%;
    height: 100%;
    stroke-width: 2.25;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0;
    transform: scale(0.7);
    transition:
      opacity var(--mica-duration-fast) var(--mica-ease),
      transform var(--mica-duration-fast) var(--mica-ease-out);
  }
  .checkbox:hover .box:not(:disabled, .on) {
    border-color: var(--mica-line-hover);
  }
  .box:active:not(:disabled) {
    transform: scale(var(--mica-press-scale));
  }
  .box.on {
    border-color: var(--mica-accent);
    background: var(--mica-accent);
  }
  .box.on svg {
    opacity: 1;
    transform: none;
  }
  .box:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .checkbox:has(.box:disabled) {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .round:has(.box[data-state="checked"]) .text {
    color: var(--mica-text-3);
    text-decoration: line-through;
  }
</style>
