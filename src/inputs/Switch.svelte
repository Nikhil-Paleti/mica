<script lang="ts">
  import "../utils/touch-target.css";
  import { Switch } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLButtonAttributes } from "svelte/elements";
  import { joinIds } from "./Field.svelte";

  type Props = Omit<
    HTMLButtonAttributes,
    "type" | "role" | "value" | "children" | "class" | "onchange"
  > & {
    /** On or off. Bindable. */
    checked?: boolean;
    /** Text before the switch. Without it, give `aria-label`. */
    children?: Snippet;
    /** One line under the label. */
    description?: string;
    size?: "sm" | "md";
    /** Submitted with a form under `name` when on. */
    name?: string;
    value?: string;
    required?: boolean;
    /** Called with the new state after a click or Space. */
    onchange?: (checked: boolean) => void;
    /** The switch's button, for focusing it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
    class?: ClassValue;
  };

  let {
    checked = $bindable(false),
    children,
    description,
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

  const uid = $props.id();
</script>

<label class={["mica-switch mica-touch-target", size, className]}>
  {#if children}
    <span class="mica-switch-text">
      <span id="{uid}-label" class="mica-switch-label">
        {@render children()}
      </span>
      {#if description}
        <span id="{uid}-description" class="mica-switch-description">
          {description}
        </span>
      {/if}
    </span>
  {/if}
  <Switch.Root
    {...rest as Switch.RootProps}
    bind:ref
    aria-labelledby={joinIds(
      children ? `${uid}-label` : undefined,
      rest["aria-labelledby"],
    )}
    aria-describedby={joinIds(
      description ? `${uid}-description` : undefined,
      rest["aria-describedby"],
    )}
    bind:checked
    onCheckedChange={(next) => onchange?.(next)}
    {name}
    {value}
    {required}
    disabled={disabled ?? false}
  >
    {#snippet child({ props })}
      <button {...props} class="mica-switch-track">
        <Switch.Thumb>
          {#snippet child({ props })}
            <span {...props} class="mica-switch-thumb"></span>
          {/snippet}
        </Switch.Thumb>
      </button>
    {/snippet}
  </Switch.Root>
</label>

<style>
  @layer mica {
    .mica-switch {
      /* Material 3's switch: a 52x32 track; a 16px handle off, 24px on and
         28px while pressed. sm is mica's smaller one for dense rows. */
      --track-width: 52px;
      --track-height: 32px;
      --handle-off: 16px;
      --handle-on: 24px;
      --handle-pressed: 28px;
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--mica-space-4);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      cursor: pointer;
    }
    .sm {
      --track-width: 40px;
      --track-height: 24px;
      --handle-off: 12px;
      --handle-on: 18px;
      --handle-pressed: 20px;
      gap: var(--mica-space-3);
    }
    .mica-switch-text {
      display: grid;
      gap: 2px;
    }
    .mica-switch-description {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    /* Off: surface-container-highest with a 2px outline border. On: primary. */
    .mica-switch-track {
      position: relative;
      display: block;
      flex: none;
      width: var(--track-width);
      height: var(--track-height);
      margin: 0;
      padding: 0;
      border: var(--mica-line-width-strong) solid var(--mica-outline);
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface-container-highest);
      cursor: inherit;
      transition:
        background-color var(--mica-duration-short3) var(--mica-easing-standard),
        border-color var(--mica-duration-short3) var(--mica-easing-standard);
    }
    .mica-switch-thumb {
      --handle: var(--handle-off);
      --layer: var(--mica-on-surface);
      position: absolute;
      top: 50%;
      left: calc(var(--track-height) / 2 - var(--mica-line-width-strong));
      display: block;
      width: var(--handle);
      height: var(--handle);
      border-radius: 50%;
      background: var(--mica-outline);
      transform: translate(-50%, -50%);
      transition:
        left var(--mica-duration-short4) var(--mica-easing-standard),
        width var(--mica-duration-short2) var(--mica-easing-standard),
        height var(--mica-duration-short2) var(--mica-easing-standard),
        background-color var(--mica-duration-short2) var(--mica-easing-standard);
    }
    /* The state layer: a 40px circle on the handle. */
    .mica-switch-thumb::before {
      content: "";
      position: absolute;
      inset: calc((var(--handle) - var(--mica-control-md)) / 2);
      border-radius: 50%;
      background: var(--layer);
      opacity: 0;
      transition: opacity var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .sm .mica-switch-thumb::before {
      inset: calc((var(--handle) - var(--mica-control-sm)) / 2);
    }
    .mica-switch:hover .mica-switch-track:not(:disabled) .mica-switch-thumb {
      background: var(--mica-on-surface-variant);
    }
    .mica-switch:hover
      .mica-switch-track:not(:disabled)
      .mica-switch-thumb::before {
      opacity: var(--mica-state-hover);
    }
    .mica-switch-track[data-state="checked"] {
      border-color: var(--mica-primary);
      background: var(--mica-primary);
    }
    .mica-switch-thumb[data-state="checked"] {
      --handle: var(--handle-on);
      --layer: var(--mica-primary);
      left: calc(
        var(--track-width) - var(--track-height) / 2 -
          var(--mica-line-width-strong)
      );
      background: var(--mica-on-primary);
    }
    .mica-switch:hover
      .mica-switch-track:not(:disabled)
      .mica-switch-thumb[data-state="checked"] {
      background: var(--mica-primary-container);
    }
    .mica-switch-track:active:not(:disabled) .mica-switch-thumb {
      --handle: var(--handle-pressed);
    }
    .mica-switch-track:active:not(:disabled) .mica-switch-thumb::before {
      opacity: var(--mica-state-pressed);
    }
    .mica-switch-track:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-switch:has(.mica-switch-track:disabled) {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
  }
</style>
