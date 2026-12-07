<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Props = Omit<HTMLButtonAttributes, "children" | "class"> & {
    /** On or off. Bindable. */
    pressed?: boolean;
    /** Icon before the text. With no children the button is icon-only and needs `label`. */
    icon?: Snippet;
    /** Accessible name. Required for icon-only buttons. It must not change with the state. */
    label?: string;
    size?: "sm" | "md";
    children?: Snippet;
    onchange?: (pressed: boolean) => void;
    class?: string;
  };

  let {
    pressed = $bindable(false),
    icon,
    label,
    size = "md",
    children,
    onchange,
    onclick,
    class: className = "",
    ...rest
  }: Props = $props();

  function toggle(event: MouseEvent & { currentTarget: HTMLButtonElement }) {
    pressed = !pressed;
    onchange?.(pressed);
    onclick?.(event);
  }
</script>

<button
  type="button"
  {...rest}
  class="toggle {size} {className}"
  class:icon-only={!children}
  aria-label={label}
  aria-pressed={pressed}
  onclick={toggle}
>
  {#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
  {#if children}<span class="text">{@render children()}</span>{/if}
</button>

<style>
  .toggle {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: var(--mica-space-2);
    height: var(--mica-control-md);
    padding: 0 var(--mica-space-3);
    border: var(--mica-line-width) solid transparent;
    border-radius: var(--mica-radius-md);
    background: transparent;
    color: var(--mica-text-2);
    font: var(--mica-type-label);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--mica-duration-fast) var(--mica-ease),
      color var(--mica-duration-fast) var(--mica-ease);
  }
  .sm {
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-sm);
    font-size: var(--mica-font-size-sm);
    gap: 6px;
  }
  .icon-only {
    width: var(--mica-control-md);
    padding: 0;
  }
  .icon-only.sm {
    width: var(--mica-control-sm);
  }
  .toggle:hover:not(:disabled) {
    background: var(--mica-hover);
    color: var(--mica-text);
  }
  .toggle[aria-pressed="true"] {
    background: var(--mica-accent-soft);
    color: var(--mica-accent-text);
  }
  .toggle:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .toggle:disabled {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .icon {
    display: inline-flex;
    width: var(--mica-icon-md);
    height: var(--mica-icon-md);
  }
  .sm .icon {
    width: var(--mica-icon-sm);
    height: var(--mica-icon-sm);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
</style>
