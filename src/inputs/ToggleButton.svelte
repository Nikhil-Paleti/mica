<script lang="ts">
  import { Toggle } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";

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
    /** The button element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
    class?: ClassValue;
  };

  let {
    pressed = $bindable(false),
    icon,
    label,
    size = "md",
    children,
    onchange,
    onclick,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();
</script>

<Toggle.Root
  {...rest as Toggle.RootProps}
  bind:ref
  bind:pressed
  onPressedChange={(next) => onchange?.(next)}
  disabled={rest.disabled ?? false}
>
  {#snippet child({ props })}
    <button
      type="button"
      {...props}
      class={["mica-toggle-button", size, className]}
      class:icon-only={!children}
      aria-label={label}
      onclick={(event) => {
        (props.onclick as ((e: MouseEvent) => void) | undefined)?.(event);
        onclick?.(event);
      }}
    >
      {#if icon}<span class="mica-toggle-button-icon" aria-hidden="true">
          {@render icon()}
        </span>{/if}
      {#if children}<span class="mica-toggle-button-text">
          {@render children()}
        </span>{/if}
    </button>
  {/snippet}
</Toggle.Root>

<style>
  @layer mica {
    .mica-toggle-button {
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
        color var(--mica-duration-fast) var(--mica-ease),
        transform var(--mica-duration-fast) var(--mica-ease);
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
    .mica-toggle-button:hover:not(:disabled) {
      background: var(--mica-hover);
      color: var(--mica-text);
    }
    .mica-toggle-button[data-state="on"] {
      background: var(--mica-muted);
      color: var(--mica-text);
    }
    .mica-toggle-button:active:not(:disabled) {
      transform: scale(var(--mica-press-scale));
    }
    .mica-toggle-button:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-toggle-button:disabled {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .mica-toggle-button-icon {
      display: inline-flex;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
    }
    .sm .mica-toggle-button-icon {
      width: var(--mica-icon-sm);
      height: var(--mica-icon-sm);
    }
    .mica-toggle-button-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
  }
</style>
