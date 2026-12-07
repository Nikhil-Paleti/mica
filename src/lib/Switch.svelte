<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLInputAttributes } from "svelte/elements";

  type Props = Omit<
    HTMLInputAttributes,
    "type" | "checked" | "role" | "size" | "children" | "class"
  > & {
    /** On or off. Bindable. */
    checked?: boolean;
    /** Text before the switch. Without it, give `aria-label`. */
    children?: Snippet;
    /** One line under the label. */
    description?: string;
    size?: "sm" | "md";
    class?: string;
  };

  let {
    checked = $bindable(false),
    children,
    description,
    size = "md",
    class: className = "",
    ...rest
  }: Props = $props();

  const uid = $props.id();
</script>

<label class="switch {size} {className}">
  {#if children}
    <span class="text">
      <span id="{uid}-label" class="label">{@render children()}</span>
      {#if description}
        <span id="{uid}-description" class="description">{description}</span>
      {/if}
    </span>
  {/if}
  <input
    type="checkbox"
    role="switch"
    aria-labelledby={children ? `${uid}-label` : undefined}
    aria-describedby={description ? `${uid}-description` : undefined}
    {...rest}
    bind:checked
  />
  <span class="track" aria-hidden="true"><span class="thumb"></span></span>
</label>

<style>
  .switch {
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
  input {
    position: absolute;
    right: 0;
    width: 32px;
    height: 20px;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .track {
    display: flex;
    flex: none;
    align-items: center;
    width: 32px;
    height: 20px;
    padding: 2px;
    border-radius: var(--mica-radius-full);
    background: var(--mica-gray-6);
    transition: background-color var(--mica-duration-base) var(--mica-ease);
  }
  .thumb {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: var(--mica-shadow-sm);
    transition: transform var(--mica-duration-base) var(--mica-ease);
  }
  .sm input,
  .sm .track {
    width: 26px;
    height: 16px;
  }
  .sm .thumb {
    width: 12px;
    height: 12px;
  }
  .sm {
    font: var(--mica-type-small);
  }
  .switch:hover input:not(:disabled, :checked) + .track {
    background: var(--mica-gray-7);
  }
  input:checked + .track {
    background: var(--mica-accent);
  }
  input:checked + .track .thumb {
    background: var(--mica-on-accent);
    transform: translateX(12px);
  }
  .sm input:checked + .track .thumb {
    transform: translateX(10px);
  }
  input:focus-visible + .track {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .switch:has(input:disabled) {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
</style>
