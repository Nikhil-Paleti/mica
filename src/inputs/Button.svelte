<script lang="ts" module>
  export type ButtonVariant = "secondary" | "primary" | "ghost" | "danger";
  export type ButtonSize = "sm" | "md" | "lg";
</script>

<script lang="ts">
  import "../utils/touch-target.css";
  import type { Snippet } from "svelte";
  import ShortcutTip from "../overlays/ShortcutTip.svelte";
  import type {
    ClassValue,
    HTMLAnchorAttributes,
    HTMLButtonAttributes,
  } from "svelte/elements";

  type Common = {
    /** secondary (default): Material 3's filled tonal button; primary: the filled button, for the one main action; ghost: the text button (alone with an icon, the standard icon button), for toolbars; danger: the filled button in error colors, for destructive actions. */
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Icon before the text. With no children the button is icon-only and needs `label`. */
    icon?: Snippet;
    /**
     * Its shortcut, shown as key caps in a tooltip on hover and keyboard
     * focus: "C" or ["⌘", "↵"]. One string is one cap. Not on touch screens,
     * nor when the button is in a Tooltip of its own. Display only: the app
     * owns the shortcut.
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
    size !== "lg" && "mica-touch-target",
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
{/snippet}

<ShortcutTip
  keys={shortcut}
  name={children ? undefined : label}
  disabled={loading || (rest as HTMLButtonAttributes).disabled}
  props={rest}
>
  {#snippet control(props)}
    {#if props.href !== undefined}
      <a
        {...props as HTMLAnchorAttributes}
        bind:this={ref}
        class={classes}
        aria-label={label}
        aria-busy={loading || undefined}
      >
        {@render body()}
      </a>
    {:else}
      {@const own = props as HTMLButtonAttributes}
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
  {/snippet}
</ShortcutTip>

<style>
  @layer mica {
    /* Material 3's buttons: 40 high (32 at sm), round, label-large, a 20px
       icon, 16px sides (12 on an icon's side, and 12 on both at sm). Each
       variant sets its container and label color; hover and press lay the
       label color over the container at Material's state-layer opacities,
       and pressing squares the corners. Round is half the height,
       not shape-full, so the change can animate. */
    .mica-button {
      --button-height: var(--mica-control-md);
      --button-space: var(--mica-space-4);
      --button-container: transparent;
      --button-label: var(--mica-primary);
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      gap: var(--mica-space-2);
      height: var(--button-height);
      padding: 0 var(--button-space);
      border: 0;
      border-radius: calc(var(--button-height) / 2);
      background: var(--button-container);
      color: var(--button-label);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      text-decoration: none;
      cursor: pointer;
      user-select: none;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard),
        box-shadow var(--mica-duration-short2) var(--mica-easing-standard),
        border-radius var(--mica-duration-short4) var(--mica-easing-standard);
    }
    .mica-button:has(> .mica-button-icon, > .mica-button-spinner) {
      padding-left: calc(var(--button-space) - var(--mica-space-1));
    }
    .sm {
      --button-height: var(--mica-control-sm);
      --button-space: var(--mica-space-3);
      gap: var(--mica-space-1);
    }
    .sm:has(> .mica-button-icon, > .mica-button-spinner) {
      padding-left: var(--button-space);
    }
    .lg {
      --button-height: var(--mica-control-lg);
      --button-space: var(--mica-space-6);
      font: var(--mica-type-title-medium);
      letter-spacing: var(--mica-tracking-title-medium);
    }
    /* The text button sits closer to its label: 12px sides, 16 after an icon. */
    .ghost,
    .ghost:has(> .mica-button-icon, > .mica-button-spinner) {
      padding: 0 var(--mica-space-3);
    }
    .ghost:has(> .mica-button-icon, > .mica-button-spinner) {
      padding-right: var(--mica-space-4);
    }
    .icon-only,
    .icon-only:has(> .mica-button-icon) {
      width: var(--button-height);
      padding: 0;
    }

    /* Filled */
    .primary {
      --button-container: var(--mica-primary);
      --button-label: var(--mica-on-primary);
    }
    /* Filled tonal, the default */
    .secondary {
      --button-container: var(--mica-secondary-container);
      --button-label: var(--mica-on-secondary-container);
    }
    /* Text button; alone with an icon, the standard icon button */
    .ghost.icon-only {
      --button-label: var(--mica-on-surface-variant);
    }
    .danger {
      --button-container: var(--mica-error);
      --button-label: var(--mica-on-error);
    }
    .mica-button:hover:not(:disabled, [aria-busy]) {
      background: color-mix(
        in srgb,
        var(--button-label) var(--mica-state-hover),
        var(--button-container)
      );
    }
    .mica-button:not(.ghost):hover:not(:disabled, [aria-busy], :active) {
      box-shadow: var(--mica-elevation-1);
    }
    .mica-button:focus-visible {
      background: color-mix(
        in srgb,
        var(--button-label) var(--mica-state-focus),
        var(--button-container)
      );
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-button:active:not(:disabled, [aria-busy]) {
      border-radius: var(--mica-shape-small);
      background: color-mix(
        in srgb,
        var(--button-label) var(--mica-state-pressed),
        var(--button-container)
      );
    }
    /* base.css fades disabled buttons; Material's colors below do it here. */
    .mica-button:disabled {
      opacity: 1;
    }
    .mica-button:disabled:not([aria-busy]) {
      background: color-mix(in srgb, var(--mica-on-surface) 10%, transparent);
      color: color-mix(
        in srgb,
        var(--mica-on-surface-variant) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .ghost:disabled:not([aria-busy]) {
      background: transparent;
    }
    .mica-button[aria-busy] {
      cursor: progress;
    }

    /* An Icon left at its default size takes Material's: 20 beside a label,
       24 alone (20 in the small button). */
    .mica-button-icon {
      --mica-icon-md: var(--mica-icon-button);
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: var(--mica-icon-button);
      height: var(--mica-icon-button);
    }
    .icon-only .mica-button-icon {
      --mica-icon-md: var(--mica-icon-xl);
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
    }
    .icon-only.sm .mica-button-icon {
      --mica-icon-md: var(--mica-icon-lg);
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
    }
    .mica-button-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-button-text {
      /* Room for the last letter, which can reach past its advance. */
      margin-inline-end: -2px;
      padding-inline-end: 2px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .mica-button-spinner {
      box-sizing: border-box;
      width: var(--mica-icon-button);
      height: var(--mica-icon-button);
      border: var(--mica-line-width-strong) solid currentColor;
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
