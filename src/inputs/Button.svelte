<script lang="ts" module>
  export type ButtonVariant = "secondary" | "primary" | "ghost" | "danger";
  export type ButtonSize = "sm" | "md" | "lg";
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import Kbd from "../display/Kbd.svelte";
  import type {
    ClassValue,
    HTMLAnchorAttributes,
    HTMLButtonAttributes,
  } from "svelte/elements";

  type Common = {
    /** secondary (default), primary for the one main action, ghost for toolbars, danger for destructive actions. */
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Icon before the text. With no children the button is icon-only and needs `label`. */
    icon?: Snippet;
    /**
     * Its shortcut, drawn as key caps on the right: "C" or ["⌘", "↵"]. One
     * string is one cap. Hidden on touch screens. Display only: the app owns
     * the shortcut.
     */
    shortcut?: string | string[];
    /** Shows a spinner and blocks presses; the text stays so the width holds. */
    loading?: boolean;
    /** Accessible name. Required for icon-only buttons. */
    label?: string;
    children?: Snippet;
    /** The button or link element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | HTMLAnchorElement | null;
    class?: ClassValue;
  };
  type Props = Common &
    (
      | (Omit<HTMLButtonAttributes, "children" | "class"> & { href?: never })
      | (Omit<HTMLAnchorAttributes, "children" | "class"> & { href: string })
    );

  let {
    variant = "secondary",
    size = "md",
    icon,
    shortcut,
    loading = false,
    label,
    children,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const classes = $derived([
    "mica-button",
    variant,
    size,
    className,
    !children && "icon-only",
  ]);
</script>

{#snippet body()}
  {#if loading}
    <span class="mica-button-spinner" aria-hidden="true"></span>
  {:else if icon}
    <span class="mica-button-icon" aria-hidden="true">{@render icon()}</span>
  {/if}
  {#if children}<span class="mica-button-text">{@render children()}</span>{/if}
  {#if shortcut}<Kbd
      keys={shortcut}
      class="mica-button-shortcut"
      aria-hidden="true"
    />{/if}
{/snippet}

{#if rest.href !== undefined}
  <a
    {...rest as HTMLAnchorAttributes}
    bind:this={ref}
    class={classes}
    aria-label={label}
    aria-busy={loading || undefined}
  >
    {@render body()}
  </a>
{:else}
  {@const own = rest as HTMLButtonAttributes}
  <button
    type="button"
    {...own}
    bind:this={ref}
    class={classes}
    aria-label={label}
    aria-busy={loading || undefined}
    disabled={own.disabled || loading}
  >
    {@render body()}
  </button>
{/if}

<style>
  @layer mica {
    .mica-button {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: var(--mica-space-2);
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-3);
      border: var(--mica-line-width) solid transparent;
      border-radius: var(--mica-radius-md);
      font: var(--mica-type-label);
      font-size: var(--mica-font-size-md);
      line-height: 1;
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      user-select: none;
      transition:
        background-color var(--mica-duration-fast) var(--mica-ease),
        border-color var(--mica-duration-fast) var(--mica-ease),
        color var(--mica-duration-fast) var(--mica-ease);
    }
    .sm {
      height: var(--mica-control-sm);
      padding: 0 var(--mica-space-2);
      border-radius: var(--mica-radius-sm);
      font-size: var(--mica-font-size-sm);
      gap: 6px;
    }
    .lg {
      height: var(--mica-control-lg);
      padding: 0 var(--mica-space-4);
      border-radius: var(--mica-radius-lg);
      font-size: var(--mica-font-size-lg);
    }
    .icon-only {
      width: var(--mica-control-md);
      padding: 0;
    }
    .icon-only.sm {
      width: var(--mica-control-sm);
    }
    .icon-only.lg {
      width: var(--mica-control-lg);
    }

    .secondary {
      border-color: var(--mica-line-strong);
      background: var(--mica-surface);
      color: var(--mica-text);
    }
    .secondary:hover:not(:disabled, [aria-busy]) {
      border-color: var(--mica-gray-7);
      background: var(--mica-bg-subtle);
    }
    .primary {
      background: var(--mica-accent);
      color: var(--mica-on-accent);
    }
    .primary:hover:not(:disabled, [aria-busy]) {
      background: var(--mica-accent-hover);
    }
    .ghost {
      background: transparent;
      color: var(--mica-text-2);
    }
    .ghost:hover:not(:disabled, [aria-busy]) {
      background: var(--mica-hover);
      color: var(--mica-text);
    }
    .danger {
      background: var(--mica-danger-solid);
      color: var(--mica-on-danger);
    }
    .danger:hover:not(:disabled, [aria-busy]) {
      background: var(--mica-danger);
    }
    .mica-button:active:not(:disabled, [aria-busy]) {
      transform: translateY(0.5px);
    }

    .mica-button:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-button:disabled {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .mica-button[aria-busy] {
      opacity: 1;
      cursor: progress;
    }

    .mica-button-icon {
      display: inline-flex;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
    }
    .sm .mica-button-icon {
      width: var(--mica-icon-sm);
      height: var(--mica-icon-sm);
    }
    .lg .mica-button-icon {
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
    }
    .mica-button-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-button-text {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* Caps tinted from the button's own text color, so they read on every variant. */
    .mica-button :global(.mica-button-shortcut) {
      margin-right: -2px;
      color: inherit;
    }
    .mica-button :global(.mica-button-shortcut .mica-kbd-cap) {
      background: color-mix(in srgb, currentColor 14%, transparent);
      color: inherit;
    }
    /* No keyboard to press it on. */
    @media (hover: none) {
      .mica-button :global(.mica-button-shortcut) {
        display: none;
      }
    }

    .mica-button-spinner {
      width: var(--mica-icon-sm);
      height: var(--mica-icon-sm);
      border: 1.5px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spin 700ms linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .mica-button-spinner {
        animation-duration: 2s;
      }
    }
  }
</style>
