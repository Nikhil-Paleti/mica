<script lang="ts" module>
  export interface Segment<T> {
    value: T;
    label: string;
    /** Key hint shown after the label, e.g. "1". Display only. */
    hint?: string;
    disabled?: boolean;
  }
</script>

<script lang="ts" generics="T">
  import { RadioGroup } from "bits-ui";
  import type { Snippet } from "svelte";
  import Field from "./Field.svelte";

  interface Props {
    options: Segment<T>[];
    /** The chosen value. Bindable. */
    value?: T;
    /** What it chooses ("Space"). Read by screen readers; shown above with `showLabel`. */
    label: string;
    /** Show the label above the control, styled like a TextField's. */
    showLabel?: boolean;
    size?: "sm" | "md";
    /** Segments share the width equally (sidebars), instead of fitting their text. */
    fill?: boolean;
    /** Leading content for a segment, e.g. an icon. */
    icon?: Snippet<[Segment<T>]>;
    /** Show only the icon; the label becomes the segment's name. */
    iconOnly?: boolean;
    onchange?: (value: T) => void;
    class?: string;
  }

  let {
    options,
    value = $bindable(),
    label,
    showLabel = false,
    size = "md",
    fill = false,
    icon,
    iconOnly = false,
    onchange,
    class: className = "",
  }: Props = $props();

  const current = $derived(options.findIndex((o) => Object.is(o.value, value)));

  function choose(next: string) {
    const option = options[Number(next)];
    if (!option || option.disabled) return;
    if (!Object.is(option.value, value)) {
      value = option.value;
      onchange?.(option.value);
    }
  }

  /** Arrow keys are the control's, not the app's shortcuts. */
  function itemProps(props: Record<string, unknown>) {
    const onkeydown = props.onkeydown as
      ((e: KeyboardEvent) => void) | undefined;
    return {
      ...props,
      onkeydown(event: KeyboardEvent) {
        onkeydown?.(event);
        if (
          [
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "Home",
            "End",
          ].includes(event.key)
        )
          event.stopPropagation();
      },
    };
  }
</script>

{#snippet control(labelledBy?: string)}
  <RadioGroup.Root
    value={current >= 0 ? String(current) : ""}
    onValueChange={choose}
    orientation="horizontal"
    loop
    aria-label={labelledBy ? undefined : label}
    aria-labelledby={labelledBy}
  >
    {#snippet child({ props })}
      <div
        {...props}
        class="mica-segmented-control segmented {size} {className}"
        class:fill
      >
        {#each options as option, index (index)}
          <RadioGroup.Item value={String(index)} disabled={option.disabled}>
            {#snippet child({ props })}
              <button
                {...itemProps(props)}
                class="segment"
                aria-label={iconOnly ? option.label : undefined}
                title={iconOnly ? option.label : undefined}
              >
                {#if icon}<span class="icon" aria-hidden="true">
                    {@render icon(option)}
                  </span>{/if}
                {#if !iconOnly}<span class="text">{option.label}</span>{/if}
                {#if option.hint && !iconOnly}<span
                    class="hint"
                    aria-hidden="true"
                  >
                    {option.hint}
                  </span>{/if}
              </button>
            {/snippet}
          </RadioGroup.Item>
        {/each}
      </div>
    {/snippet}
  </RadioGroup.Root>
{/snippet}

{#if showLabel}
  <Field {label} mode="text" class="mica-segmented-field">
    {#snippet children({ labelId })}{@render control(labelId)}{/snippet}
  </Field>
{:else}
  {@render control()}
{/if}

<style>
  .segmented {
    display: inline-flex;
    gap: 2px;
    max-width: 100%;
    padding: var(--mica-space-1);
    border-radius: var(--mica-radius-md);
    background: color-mix(in srgb, var(--mica-text) 8%, transparent);
    box-shadow: var(--mica-shadow-mini-inset);
  }
  .fill {
    display: flex;
  }
  .fill .segment {
    flex: 1;
  }
  .segment {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    height: calc(var(--mica-control-md) - 8px);
    padding: 0 var(--mica-space-3);
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--mica-text-2);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-md);
    font-weight: var(--mica-weight-semibold);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--mica-duration-fast) var(--mica-ease),
      color var(--mica-duration-fast) var(--mica-ease);
  }
  .sm .segment {
    height: calc(var(--mica-control-sm) - 8px);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-xs);
    font-size: var(--mica-font-size-sm);
  }
  .segment:hover:not(:disabled, [data-state="checked"]) {
    color: var(--mica-text);
  }
  .segment[data-state="checked"] {
    background: light-dark(var(--mica-raised), var(--mica-muted));
    box-shadow: var(--mica-shadow-mini);
    color: var(--mica-text);
  }
  .segment:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
  .segment:disabled {
    color: var(--mica-text-disabled);
    cursor: not-allowed;
  }
  .text {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .icon {
    display: inline-flex;
    width: var(--mica-icon-sm);
    height: var(--mica-icon-sm);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .hint {
    color: var(--mica-text-3);
    font-size: var(--mica-font-size-xs);
  }
</style>
