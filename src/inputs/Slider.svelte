<script lang="ts">
  import { Slider } from "bits-ui";

  interface Props {
    /** One number, or two for a range ([low, high]). Bindable. */
    value: number | [number, number];
    min?: number;
    max?: number;
    step?: number;
    /** Name for screen readers ("Volume"). With a range, thumbs are "<label> minimum" and "maximum". */
    label: string;
    /** Spoken value, e.g. (v) => `${v}%`. Default: the number. */
    format?: (value: number) => string;
    disabled?: boolean;
    size?: "sm" | "md";
    /** Called while dragging. */
    onchange?: (value: number | [number, number]) => void;
    /** Called once when a drag or key press ends. */
    oncommit?: (value: number | [number, number]) => void;
    class?: string;
  }

  let {
    value = $bindable(),
    min = 0,
    max = 100,
    step = 1,
    label,
    format,
    disabled = false,
    size = "md",
    onchange,
    oncommit,
    class: className = "",
  }: Props = $props();

  const range = $derived(Array.isArray(value));
  const values = $derived(Array.isArray(value) ? value : [value]);

  function set(next: number[]) {
    value = range ? [next[0]!, next[1]!] : next[0]!;
    onchange?.(value);
  }
  function commit(next: number[]) {
    oncommit?.(range ? [next[0]!, next[1]!] : next[0]!);
  }
  const thumbLabel = (index: number) =>
    range ? `${label} ${index === 0 ? "minimum" : "maximum"}` : label;

  function onkeydown(
    event: KeyboardEvent,
    handler: ((e: KeyboardEvent) => void) | undefined,
  ) {
    // Arrow, Page, Home and End keys move the thumb, not app shortcuts.
    if (
      /^(Arrow|Page|Home$|End$)/.test(event.key) &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    )
      event.stopPropagation();
    handler?.(event);
  }
</script>

<Slider.Root
  type="multiple"
  value={values}
  onValueChange={set}
  onValueCommit={commit}
  {min}
  {max}
  {step}
  {disabled}
>
  {#snippet child({ props, thumbItems })}
    <span {...props} class="mica-slider slider {size} {className}">
      <span class="track">
        <Slider.Range>
          {#snippet child({ props })}<span {...props} class="range"
            ></span>{/snippet}
        </Slider.Range>
      </span>
      {#each thumbItems as { index } (index)}
        <Slider.Thumb {index}>
          {#snippet child({ props })}
            <span
              {...props}
              class="thumb"
              aria-label={thumbLabel(index)}
              aria-valuetext={format?.(values[index] ?? 0)}
              onkeydown={(event) =>
                onkeydown(
                  event,
                  props.onkeydown as ((e: KeyboardEvent) => void) | undefined,
                )}
            ></span>
          {/snippet}
        </Slider.Thumb>
      {/each}
    </span>
  {/snippet}
</Slider.Root>

<style>
  .slider {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    min-width: 80px;
    height: 24px;
    touch-action: none;
    user-select: none;
    cursor: pointer;
  }
  .sm {
    height: 20px;
  }
  .track {
    position: relative;
    flex: 1;
    height: 8px;
    overflow: hidden;
    border-radius: var(--mica-radius-full);
    background: color-mix(in srgb, var(--mica-text) 10%, transparent);
    box-shadow: var(--mica-shadow-mini-inset);
  }
  .sm .track {
    height: 6px;
  }
  .range {
    position: absolute;
    height: 100%;
    background: var(--mica-accent);
  }
  .thumb {
    display: block;
    width: 22px;
    height: 22px;
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-radius: 50%;
    background: light-dark(#ffffff, var(--mica-gray-12));
    box-shadow: var(--mica-shadow-mini);
    cursor: grab;
    transition: transform var(--mica-duration-fast) var(--mica-ease);
  }
  .sm .thumb {
    width: 18px;
    height: 18px;
  }
  .thumb:hover {
    transform: scale(1.06);
  }
  .thumb:active {
    cursor: grabbing;
    transform: scale(var(--mica-press-scale));
  }
  .thumb:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  .slider[data-disabled] {
    opacity: var(--mica-disabled-opacity);
    cursor: not-allowed;
  }
  .slider[data-disabled] .thumb {
    cursor: not-allowed;
    transform: none;
  }
</style>
