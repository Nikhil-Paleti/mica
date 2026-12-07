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
  import type { Snippet } from "svelte";
  import Field from "./Field.svelte";
  import { step } from "./list";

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

  let buttons: HTMLButtonElement[] = $state([]);
  const current = $derived(options.findIndex((o) => Object.is(o.value, value)));
  const focusable = $derived(
    current >= 0 ? current : options.findIndex((o) => !o.disabled),
  );

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    if (!Object.is(option.value, value)) {
      value = option.value;
      onchange?.(option.value);
    }
  }

  function onKey(event: KeyboardEvent, index: number) {
    const dir =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    let next = -1;
    if (dir)
      next = step(options.length, index, dir, (i) => !!options[i]?.disabled);
    else if (event.key === "Home")
      next = step(options.length, -1, 1, (i) => !!options[i]?.disabled);
    else if (event.key === "End")
      next = step(
        options.length,
        options.length,
        -1,
        (i) => !!options[i]?.disabled,
      );
    if (next < 0) return;
    event.preventDefault();
    event.stopPropagation();
    choose(next);
    buttons[next]?.focus();
  }
</script>

{#snippet control(labelledBy?: string)}
  <div
    class="segmented {size} {className}"
    class:fill
    role="radiogroup"
    aria-label={labelledBy ? undefined : label}
    aria-labelledby={labelledBy}
  >
    {#each options as option, index (index)}
      <button
        bind:this={buttons[index]}
        type="button"
        class="segment"
        role="radio"
        aria-checked={index === current}
        aria-label={iconOnly ? option.label : undefined}
        title={iconOnly ? option.label : undefined}
        tabindex={index === focusable ? 0 : -1}
        disabled={option.disabled}
        onclick={() => choose(index)}
        onkeydown={(event) => onKey(event, index)}
      >
        {#if icon}<span class="icon" aria-hidden="true">
            {@render icon(option)}
          </span>{/if}
        {#if !iconOnly}<span class="text">{option.label}</span>{/if}
        {#if option.hint && !iconOnly}<span class="hint" aria-hidden="true">
            {option.hint}
          </span>{/if}
      </button>
    {/each}
  </div>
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
    padding: 2px;
    border-radius: var(--mica-radius-md);
    background: var(--mica-gray-4);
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
    height: calc(var(--mica-control-md) - 4px);
    padding: 0 10px;
    border: 0;
    border-radius: var(--mica-radius-sm);
    background: transparent;
    color: var(--mica-text-2);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-md);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--mica-duration-fast) var(--mica-ease),
      color var(--mica-duration-fast) var(--mica-ease);
  }
  .sm .segment {
    height: calc(var(--mica-control-sm) - 4px);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-xs);
    font-size: var(--mica-font-size-sm);
  }
  .segment:hover:not(:disabled, [aria-checked="true"]) {
    color: var(--mica-text);
  }
  .segment[aria-checked="true"] {
    background: var(--mica-raised);
    box-shadow: var(--mica-shadow-sm);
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
