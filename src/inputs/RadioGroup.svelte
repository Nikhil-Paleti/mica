<script lang="ts">
  import type { Option } from "../utils/option";
  import { RadioGroup } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Field, { joinIds } from "./Field.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > & {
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
    /** The radiogroup element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  };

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
    ref = $bindable(null),
    class: className,
    ...rest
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
  class={["mica-radio-group", orientation, className]}
>
  {#snippet children({ labelId, describedBy })}
    <RadioGroup.Root
      {...rest as RadioGroup.RootProps}
      bind:ref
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
      aria-labelledby={joinIds(labelId, rest["aria-labelledby"])}
      aria-describedby={joinIds(describedBy, rest["aria-describedby"])}
      aria-invalid={error ? true : undefined}
    >
      {#snippet child({ props })}
        <div {...props} class="mica-radio-group-options {orientation}">
          {#each options as option, index (option.value)}
            <!-- Ids go by place, not value: a value may hold spaces or symbols. -->
            <label
              class="mica-radio-group-option"
              class:off={disabled || option.disabled}
            >
              <RadioGroup.Item value={option.value} disabled={option.disabled}>
                {#snippet child({ props })}
                  <button
                    {...props}
                    class="mica-radio-group-dot"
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
              <span class="mica-radio-group-text">
                <span id="{uid}-{index}">{option.label}</span>
                {#if option.description}
                  <span
                    id="{uid}-{index}-d"
                    class="mica-radio-group-description"
                  >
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
  @layer mica {
    .mica-radio-group-options {
      display: grid;
      flex: 1 1 100%;
      gap: var(--mica-space-3);
      min-width: 0;
    }
    .mica-radio-group-options.horizontal {
      display: flex;
      flex-wrap: wrap;
      gap: var(--mica-space-3) var(--mica-space-5);
    }
    .mica-radio-group-option {
      display: flex;
      align-items: flex-start;
      gap: var(--mica-space-3);
      color: var(--mica-text);
      font: var(--mica-type-body);
      cursor: pointer;
    }
    .mica-radio-group-text {
      display: grid;
      gap: 2px;
    }
    .mica-radio-group-description {
      color: var(--mica-text-2);
      font: var(--mica-type-small);
    }
    .mica-radio-group-dot {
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
    .mica-radio-group-dot::after {
      content: "";
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--mica-on-accent);
      transform: scale(0);
      transition: transform var(--mica-duration-fast) var(--mica-ease);
    }
    .mica-radio-group-option:hover
      .mica-radio-group-dot:not(:disabled, [data-state="checked"]) {
      border-color: var(--mica-text-3);
    }
    .mica-radio-group-dot[data-state="checked"] {
      border-color: var(--mica-accent);
      background: var(--mica-accent);
    }
    .mica-radio-group-dot[data-state="checked"]::after {
      transform: scale(1);
    }
    .mica-radio-group-dot:active:not(:disabled) {
      transform: scale(var(--mica-press-scale));
    }
    .mica-radio-group-dot:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .off {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
  }
</style>
