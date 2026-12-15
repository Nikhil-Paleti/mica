<script lang="ts" module>
  /** The words a Slider says of its own. Pass any of them in `labels`. */
  export interface SliderLabels {
    /** Name of a range's low thumb, from the slider's label. */
    minimum: (label: string) => string;
    /** Name of a range's high thumb, from the slider's label. */
    maximum: (label: string) => string;
  }
</script>

<script lang="ts">
  import { Slider } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { formatNumber, withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "onchange"
  > & {
    /** One number, or two for a range ([low, high]). Bindable. */
    value: number | [number, number];
    min?: number;
    max?: number;
    step?: number;
    /** Name for screen readers ("Volume"). With a range, thumbs are "<label> minimum" and "maximum". */
    label: string;
    /** Spoken value, e.g. (v) => `${v}%`. Default: the number. */
    format?: (value: number) => string;
    /** Language the number is said in when there's no `format` ("de"). */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `minimum`: (label) => `${label} minimum`; `maximum`: (label) =>
     * `${label} maximum`.
     */
    labels?: Partial<SliderLabels>;
    disabled?: boolean;
    size?: "sm" | "md";
    /** Called while dragging. */
    onchange?: (value: number | [number, number]) => void;
    /** Called once when a drag or key press ends. */
    oncommit?: (value: number | [number, number]) => void;
    /** The root element, for measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
    class?: ClassValue;
  };

  let {
    value = $bindable(),
    min = 0,
    max = 100,
    step = 1,
    label,
    format,
    locale,
    labels,
    disabled = false,
    size = "md",
    onchange,
    oncommit,
    ref = $bindable(null),
    class: className,
    ...rest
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
  const words = $derived(
    withLabels<SliderLabels>(
      {
        minimum: (label) => `${label} minimum`,
        maximum: (label) => `${label} maximum`,
      },
      labels,
    ),
  );
  const thumbLabel = (index: number) =>
    range ? words[index === 0 ? "minimum" : "maximum"](label) : label;
  const valueText = (value: number) =>
    format
      ? format(value)
      : locale === undefined
        ? undefined
        : formatNumber(value, locale);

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
  {...rest as Slider.RootProps}
  bind:ref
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
    <span {...props} class={["mica-slider", size, className]}>
      <span class="mica-slider-track">
        <Slider.Range>
          {#snippet child({ props })}<span {...props} class="mica-slider-range"
            ></span>{/snippet}
        </Slider.Range>
      </span>
      {#each thumbItems as { index } (index)}
        <Slider.Thumb {index}>
          {#snippet child({ props })}
            <span
              {...props}
              class="mica-slider-thumb"
              aria-label={thumbLabel(index)}
              aria-valuetext={valueText(values[index] ?? 0)}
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
  @layer mica {
    .mica-slider {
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
    .mica-slider-track {
      position: relative;
      flex: 1;
      height: 8px;
      overflow: hidden;
      border-radius: var(--mica-radius-full);
      background: color-mix(in srgb, var(--mica-text) 10%, transparent);
      box-shadow: var(--mica-shadow-mini-inset);
    }
    .sm .mica-slider-track {
      height: 6px;
    }
    .mica-slider-range {
      position: absolute;
      height: 100%;
      background: var(--mica-accent);
    }
    .mica-slider-thumb {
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
    .sm .mica-slider-thumb {
      width: 18px;
      height: 18px;
    }
    .mica-slider-thumb:hover {
      transform: scale(1.06);
    }
    .mica-slider-thumb:active {
      cursor: grabbing;
      transform: scale(var(--mica-press-scale));
    }
    .mica-slider-thumb:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-slider[data-disabled] {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .mica-slider[data-disabled] .mica-slider-thumb {
      cursor: not-allowed;
      transform: none;
    }
  }
</style>
