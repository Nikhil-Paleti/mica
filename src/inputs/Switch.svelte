<script lang="ts">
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

<label class={["mica-switch", size, className]}>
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
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--mica-space-3);
      color: var(--mica-text);
      font: var(--mica-type-body);
      cursor: pointer;
    }
    .mica-switch-text {
      display: grid;
      gap: 2px;
    }
    .mica-switch-description {
      color: var(--mica-text-2);
      font: var(--mica-type-small);
    }
    .mica-switch-track {
      display: flex;
      flex: none;
      align-items: center;
      width: 40px;
      height: 24px;
      margin: 0;
      padding: 0 2px;
      border: 0;
      border-radius: var(--mica-radius-full);
      background: color-mix(in srgb, var(--mica-text) 12%, transparent);
      box-shadow: var(--mica-shadow-mini-inset);
      cursor: inherit;
      transition: background-color var(--mica-duration-base) var(--mica-ease);
    }
    .mica-switch-thumb {
      display: block;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: light-dark(#ffffff, var(--mica-gray-12));
      box-shadow: var(--mica-shadow-mini);
      transition: transform var(--mica-duration-base) var(--mica-ease);
    }
    .sm .mica-switch-track {
      width: 32px;
      height: 20px;
    }
    .sm .mica-switch-thumb {
      width: 16px;
      height: 16px;
    }
    .sm {
      font: var(--mica-type-small);
    }
    .mica-switch:hover
      .mica-switch-track:not(:disabled, [data-state="checked"]) {
      background: color-mix(in srgb, var(--mica-text) 18%, transparent);
    }
    .mica-switch-track[data-state="checked"] {
      background: var(--mica-accent);
      box-shadow: none;
    }
    .mica-switch-thumb[data-state="checked"] {
      background: var(--mica-on-accent);
      transform: translateX(16px);
    }
    .sm .mica-switch-thumb[data-state="checked"] {
      transform: translateX(12px);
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
