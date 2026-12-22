<script lang="ts">
  import "../utils/touch-target.css";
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
      class={["mica-toggle-button mica-touch-target", size, className]}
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
    /* Material 3's tonal toggle button, and with no label its tonal toggle
       icon button: 40 high (32 at sm), label-large. Off it is round, in
       secondary-container; on it is squarer, in secondary. Pressing squares
       it further, and hover and press lay the label color over the
       container. */
    .mica-toggle-button {
      --toggle-height: var(--mica-control-md);
      --toggle-space: var(--mica-space-4);
      --toggle-container: var(--mica-secondary-container);
      --toggle-label: var(--mica-on-secondary-container);
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: var(--mica-space-2);
      height: var(--toggle-height);
      padding: 0 var(--toggle-space);
      border: 0;
      border-radius: calc(var(--toggle-height) / 2);
      background: var(--toggle-container);
      color: var(--toggle-label);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard),
        border-radius var(--mica-duration-short4) var(--mica-easing-standard);
    }
    .mica-toggle-button:has(> .mica-toggle-button-icon) {
      padding-left: calc(var(--toggle-space) - var(--mica-space-1));
    }
    .sm {
      --toggle-height: var(--mica-control-sm);
      --toggle-space: var(--mica-space-3);
      gap: var(--mica-space-1);
    }
    .sm:has(> .mica-toggle-button-icon) {
      padding-left: var(--toggle-space);
    }
    .icon-only,
    .icon-only:has(> .mica-toggle-button-icon) {
      width: var(--toggle-height);
      padding: 0;
    }
    .mica-toggle-button[data-state="on"] {
      --toggle-container: var(--mica-secondary);
      --toggle-label: var(--mica-on-secondary);
      border-radius: var(--mica-shape-medium);
    }
    .mica-toggle-button:hover:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--toggle-label) var(--mica-state-hover),
        var(--toggle-container)
      );
    }
    .mica-toggle-button:active:not(:disabled) {
      border-radius: var(--mica-shape-small);
      background: color-mix(
        in srgb,
        var(--toggle-label) var(--mica-state-pressed),
        var(--toggle-container)
      );
    }
    .mica-toggle-button:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-toggle-button:disabled {
      opacity: 1;
      background: color-mix(in srgb, var(--mica-on-surface) 10%, transparent);
      color: color-mix(
        in srgb,
        var(--mica-on-surface-variant) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    /* An Icon left at its default size takes Material's: 20 beside a label,
       24 alone (20 in the small one). */
    .mica-toggle-button-icon {
      --mica-icon-md: var(--mica-icon-button);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--mica-icon-button);
      height: var(--mica-icon-button);
    }
    .icon-only .mica-toggle-button-icon {
      --mica-icon-md: var(--mica-icon-xl);
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .icon-only.sm .mica-toggle-button-icon {
      --mica-icon-md: var(--mica-icon-lg);
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
    }
    .mica-toggle-button-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
  }
</style>
