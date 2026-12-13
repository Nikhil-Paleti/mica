<script lang="ts" module>
  import type { Option } from "../utils/option";

  /**
   * @deprecated Use `Option` from mica; `RadioOption` goes in 0.14. A
   * RadioGroup draws an option's `label` and `description`.
   */
  export type RadioOption = Option<string>;
</script>

<script lang="ts">
  import { RadioGroup } from "bits-ui";
  import Field from "./Field.svelte";

  interface Props {
    options: Option[];
    /** The chosen value. Bindable. */
    value?: string;
    /** Name of the group. Shown above it unless `hideLabel`. */
    label: string;
    hideLabel?: boolean;
    /** Help under the group. */
    description?: string;
    /** Error under the group; marks it invalid. Replaces the description while set. */
    error?: string;
    orientation?: "vertical" | "horizontal";
    /** Submitted with a form under `name`. */
    name?: string;
    /** One must be chosen. Adds a red asterisk after the label. */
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
    description,
    error,
    orientation = "vertical",
    name,
    required,
    disabled = false,
    onchange,
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
</script>

<Field
  {label}
  {hideLabel}
  {description}
  {error}
  required={!!required}
  mode="text"
  class="mica-radio-group radio-group {orientation} {className}"
>
  {#snippet children({ labelId, describedBy })}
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
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
    >
      {#snippet child({ props })}
        <div {...props} class="options {orientation}">
          {#each options as option, index (option.value)}
            <!-- Ids go by place, not value: a value may hold spaces or symbols. -->
            <label class="option" class:off={disabled || option.disabled}>
              <RadioGroup.Item value={option.value} disabled={option.disabled}>
                {#snippet child({ props })}
                  <button
                    {...props}
                    class="dot"
                    aria-labelledby="{uid}-{index}"
                    aria-describedby={option.description
                      ? `${uid}-${index}-d`
                      : undefined}
                    onkeydown={(event) => {
                      // Arrows choose within the group, not app shortcuts.
                      if (event.key.startsWith("Arrow"))
                        event.stopPropagation();
                      (
                        props.onkeydown as
                          ((e: KeyboardEvent) => void) | undefined
                      )?.(event);
                    }}
                  ></button>
                {/snippet}
              </RadioGroup.Item>
              <span class="text">
                <span id="{uid}-{index}">{option.label}</span>
                {#if option.description}
                  <span id="{uid}-{index}-d" class="description">
                    {option.description}
                  </span>
                {/if}
              </span>
            </label>
          {/each}
        </div>
      {/snippet}
    </RadioGroup.Root>
  {/snippet}
</Field>

<style>
  .options {
    display: grid;
    flex: 1 1 100%;
    gap: var(--mica-space-3);
    min-width: 0;
  }
  .options.horizontal {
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
    width: var(--mica-check-md);
    height: var(--mica-check-md);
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
