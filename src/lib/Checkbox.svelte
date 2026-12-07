<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";

  type Props = Omit<
    HTMLInputAttributes,
    "type" | "checked" | "indeterminate" | "size" | "children" | "class"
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
    class?: string;
  };

  let {
    checked = $bindable(false),
    indeterminate = $bindable(false),
    children,
    shape = "square",
    size = "md",
    class: className = "",
    ...rest
  }: Props = $props();
</script>

<label class="checkbox {shape} {size} {className}" class:bare={!children}>
  <input type="checkbox" {...rest} bind:checked bind:indeterminate />
  <span class="box" aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
      {#if indeterminate}
        <path d="M4.5 8h7" />
      {:else}
        <path d="m4.2 8.3 2.5 2.4 5-5.4" />
      {/if}
    </svg>
  </span>
  {#if children}<span class="text">{@render children()}</span>{/if}
</label>

<style>
  .checkbox {
    position: relative;
    display: inline-flex;
    align-items: flex-start;
    gap: var(--mica-space-2);
    color: var(--mica-text);
    font: var(--mica-type-body);
    cursor: pointer;
  }
  input {
    position: absolute;
    width: 16px;
    height: 16px;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .box {
    display: grid;
    flex: none;
    place-items: center;
    width: 16px;
    height: 16px;
    margin-top: 1px;
    border: var(--mica-line-width-strong) solid var(--mica-gray-8);
    border-radius: var(--mica-radius-xs);
    background: var(--mica-surface);
    color: var(--mica-on-accent);
    transition:
      background-color var(--mica-duration-fast) var(--mica-ease),
      border-color var(--mica-duration-fast) var(--mica-ease);
  }
  .bare .box {
    margin-top: 0;
  }
  .round .box {
    border-radius: 50%;
  }
  .sm .box,
  .sm input {
    width: 14px;
    height: 14px;
  }
  .sm {
    font: var(--mica-type-small);
  }
  svg {
    width: 100%;
    height: 100%;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0;
    transform: scale(0.7);
    transition:
      opacity var(--mica-duration-fast) var(--mica-ease),
      transform var(--mica-duration-fast) var(--mica-ease-out);
  }
  .checkbox:hover input:not(:disabled) + .box {
    border-color: var(--mica-gray-9);
  }
  input:checked + .box,
  input:indeterminate + .box {
    border-color: var(--mica-accent);
    background: var(--mica-accent);
  }
  .checkbox:hover input:is(:checked, :indeterminate):not(:disabled) + .box {
    border-color: var(--mica-accent-hover);
    background: var(--mica-accent-hover);
  }
  input:checked + .box svg,
  input:indeterminate + .box svg {
    opacity: 1;
    transform: none;
  }
  input:focus-visible + .box {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .checkbox:has(input:disabled) {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .round input:checked ~ .text {
    color: var(--mica-text-3);
    text-decoration: line-through;
  }
</style>
