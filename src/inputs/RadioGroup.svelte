<script lang="ts" module>
  export interface RadioOption {
    value: string;
    label: string;
    /** One line under the label. */
    description?: string;
    disabled?: boolean;
  }
</script>

<script lang="ts">
  import { RadioGroup } from "bits-ui";

  interface Props {
    options: RadioOption[];
    /** The chosen value. Bindable. */
    value?: string;
    /** Name of the group. Shown above it unless `hideLabel`. */
    label: string;
    hideLabel?: boolean;
    orientation?: "vertical" | "horizontal";
    /** Submitted with a form under `name`. */
    name?: string;
    required?: boolean;
    disabled?: boolean;
    onchange?: (value: string) => void;
    class?: string;
  }

  let {
    options,
    value = $bindable(),
    label,
    hideLabel = false,
    orientation = "vertical",
    name,
    required,
    disabled = false,
    onchange,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
</script>

<div class="mica-radio-group radio-group {orientation} {className}">
  <span id="{uid}-label" class="group-label" class:hidden={hideLabel}>
    {label}
  </span>
  <RadioGroup.Root
    value={value ?? ""}
    onValueChange={(next) => {
      value = next;
      onchange?.(next);
    }}
    {orientation}
    {name}
    {required}
    {disabled}
    loop
    aria-labelledby="{uid}-label"
  >
    {#snippet child({ props })}
      <div {...props} class="options">
        {#each options as option (option.value)}
          <label class="option" class:off={disabled || option.disabled}>
            <RadioGroup.Item value={option.value} disabled={option.disabled}>
              {#snippet child({ props })}
                <button
                  {...props}
                  class="dot"
                  aria-labelledby="{uid}-{option.value}"
                  aria-describedby={option.description
                    ? `${uid}-${option.value}-d`
                    : undefined}
                  onkeydown={(event) => {
                    // Arrows choose within the group, not app shortcuts.
                    if (event.key.startsWith("Arrow")) event.stopPropagation();
                    (
                      props.onkeydown as
                        ((e: KeyboardEvent) => void) | undefined
                    )?.(event);
                  }}
                ></button>
              {/snippet}
            </RadioGroup.Item>
            <span class="text">
              <span id="{uid}-{option.value}">{option.label}</span>
              {#if option.description}
                <span id="{uid}-{option.value}-d" class="description">
                  {option.description}
                </span>
              {/if}
            </span>
          </label>
        {/each}
      </div>
    {/snippet}
  </RadioGroup.Root>
</div>

<style>
  .radio-group {
    display: grid;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  .group-label {
    color: var(--mica-text);
    font: var(--mica-type-label);
  }
  .hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .options {
    display: grid;
    gap: var(--mica-space-3);
  }
  .horizontal .options {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-3) var(--mica-space-5);
  }
  .option {
    display: flex;
    align-items: flex-start;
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
  .dot {
    display: grid;
    flex: none;
    place-items: center;
    width: 20px;
    height: 20px;
    margin: 1px 0 0;
    padding: 0;
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-radius: 50%;
    background: var(--mica-raised);
    cursor: inherit;
    transition:
      border-color var(--mica-duration-fast) var(--mica-ease),
      background-color var(--mica-duration-fast) var(--mica-ease),
      transform var(--mica-duration-fast) var(--mica-ease);
  }
  .dot::after {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--mica-on-accent);
    transform: scale(0);
    transition: transform var(--mica-duration-fast) var(--mica-ease);
  }
  .option:hover .dot:not(:disabled, [data-state="checked"]) {
    border-color: var(--mica-text-3);
  }
  .dot[data-state="checked"] {
    border-color: var(--mica-accent);
    background: var(--mica-accent);
  }
  .dot[data-state="checked"]::after {
    transform: scale(1);
  }
  .dot:active:not(:disabled) {
    transform: scale(var(--mica-press-scale));
  }
  .dot:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .off {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
</style>
