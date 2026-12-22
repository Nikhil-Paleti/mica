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
  import "../utils/touch-target.css";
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
    <span {...props} class={["mica-slider mica-touch-target", size, className]}>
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
    /* Material 3's slider: a 4px track, primary where it is active and
       surface-container-highest elsewhere, and a 20px primary handle with a
       40px round state layer on hover, focus and drag. */
    .mica-slider {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      min-width: calc(2 * var(--mica-control-md));
      height: var(--mica-space-6);
      touch-action: none;
      user-select: none;
      cursor: pointer;
    }
    .sm {
      height: var(--mica-space-5);
    }
    .mica-slider-track {
      position: relative;
      flex: 1;
      height: var(--mica-space-1);
      overflow: hidden;
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface-container-highest);
    }
    .mica-slider-range {
      position: absolute;
      height: 100%;
      background: var(--mica-primary);
    }
    .mica-slider-thumb {
      display: block;
      width: var(--mica-check-md);
      height: var(--mica-check-md);
      border-radius: 50%;
      background: var(--mica-primary);
      cursor: grab;
      transition: box-shadow var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .sm .mica-slider-thumb {
      width: var(--mica-check-sm);
      height: var(--mica-check-sm);
    }
    /* The state layer, a 40px ring of primary around the handle. */
    .mica-slider-thumb:hover {
      box-shadow: 0 0 0
        calc((var(--mica-control-md) - var(--mica-check-md)) / 2)
        color-mix(
          in srgb,
          var(--mica-primary) var(--mica-state-hover),
          transparent
        );
    }
    .mica-slider-thumb:active {
      cursor: grabbing;
      box-shadow: 0 0 0
        calc((var(--mica-control-md) - var(--mica-check-md)) / 2)
        color-mix(
          in srgb,
          var(--mica-primary) var(--mica-state-pressed),
          transparent
        );
    }
    .mica-slider-thumb:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-slider[data-disabled] {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
    .mica-slider[data-disabled] .mica-slider-track {
      background: color-mix(
        in srgb,
        var(--mica-on-surface)
          calc(var(--mica-disabled-container-opacity) * 100%),
        transparent
      );
    }
    .mica-slider[data-disabled] .mica-slider-range,
    .mica-slider[data-disabled] .mica-slider-thumb {
      background: var(--mica-on-surface);
    }
    .mica-slider[data-disabled] .mica-slider-thumb {
      cursor: not-allowed;
      box-shadow: none;
    }
  }
</style>
