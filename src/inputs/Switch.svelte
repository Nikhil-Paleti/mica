<script lang="ts">
  import { Switch } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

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
    class?: string;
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
    class: className = "",
    ...rest
  }: Props = $props();

  const uid = $props.id();
</script>

<label class="mica-switch {size} {className}">
  {#if children}
    <span class="text">
      <span id="{uid}-label" class="label">{@render children()}</span>
      {#if description}
        <span id="{uid}-description" class="description">{description}</span>
      {/if}
    </span>
  {/if}
  <Switch.Root
    bind:checked
    onCheckedChange={(next) => onchange?.(next)}
    {name}
    {value}
    {required}
    disabled={disabled ?? false}
  >
    {#snippet child({ props })}
      <button
        aria-labelledby={children ? `${uid}-label` : undefined}
        aria-describedby={description ? `${uid}-description` : undefined}
        {...rest}
        {...props}
        class="track"
      >
        <Switch.Thumb>
          {#snippet child({ props })}
            <span {...props} class="thumb"></span>
          {/snippet}
        </Switch.Thumb>
      </button>
    {/snippet}
  </Switch.Root>
</label>

<style>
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
  .text {
    display: grid;
    gap: 2px;
  }
  .description {
    color: var(--mica-text-2);
    font: var(--mica-type-small);
  }
  .track {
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
  .thumb {
    display: block;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: light-dark(#ffffff, var(--mica-gray-12));
    box-shadow: var(--mica-shadow-mini);
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
  .sm .track {
    width: 32px;
    height: 20px;
  }
  .sm .thumb {
    width: 16px;
    height: 16px;
  }
  .sm {
    font: var(--mica-type-small);
  }
  .mica-switch:hover .track:not(:disabled, [data-state="checked"]) {
    background: color-mix(in srgb, var(--mica-text) 18%, transparent);
  }
  .track[data-state="checked"] {
    background: var(--mica-accent);
    box-shadow: none;
  }
  .thumb[data-state="checked"] {
    background: var(--mica-on-accent);
    transform: translateX(16px);
  }
  .sm .thumb[data-state="checked"] {
    transform: translateX(12px);
  }
  .track:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .mica-switch:has(.track:disabled) {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
</style>
