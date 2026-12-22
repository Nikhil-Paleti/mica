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

  /** Where the track starts, each handle sits and the track ends, from 0 to 1. */
  const stops = $derived([
    0,
    ...values.map((v) =>
      Math.min(1, Math.max(0, (v - min) / (max - min || 1))),
    ),
    1,
  ]);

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
  thumbPositioning="exact"
>
  {#snippet child({ props, thumbItems })}
    <span {...props} class={["mica-slider mica-touch-target", size, className]}>
      <!-- The track in pieces, with a gap around each handle. -->
      {#each stops.slice(1) as end, i (i)}
        <span
          class="mica-slider-track"
          class:active={i === (range ? 1 : 0)}
          style:--from={stops[i]}
          style:--to={end}
        ></span>
      {/each}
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
    /* Material 3's slider: a 16px track, primary where it is active and
       secondary-container elsewhere, a 4x44 handle in primary with 6px clear
       on both sides, half as wide while pressed or focused, and a dot at an
       open end. The small one is 12 and 32. */
    .mica-slider {
      --slider-track: 16px;
      --slider-handle: 44px;
      position: relative;
      display: flex;
      align-items: center;
      /* Room for half a handle at each end. */
      width: calc(100% - 4px);
      min-width: calc(2 * var(--mica-control-md));
      margin-inline: 2px;
      height: var(--slider-handle);
      touch-action: none;
      user-select: none;
      cursor: pointer;
    }
    .sm {
      --slider-track: 12px;
      --slider-handle: 32px;
    }
    /* A piece runs from --from to --to, 8px short of a handle's middle. */
    .mica-slider-track {
      --slider-dot: var(--mica-on-secondary-container);
      position: absolute;
      right: calc((1 - var(--to)) * 100% + 8px);
      left: calc(var(--from) * 100% + 8px);
      height: var(--slider-track);
      overflow: hidden;
      border-radius: 2px;
      background: var(--mica-secondary-container);
    }
    .mica-slider-track.active {
      background: var(--mica-primary);
    }
    .mica-slider-track:first-child {
      left: -2px;
      border-start-start-radius: calc(var(--slider-track) / 2);
      border-end-start-radius: calc(var(--slider-track) / 2);
    }
    .mica-slider-track:nth-last-child(1 of .mica-slider-track) {
      right: -2px;
      border-start-end-radius: calc(var(--slider-track) / 2);
      border-end-end-radius: calc(var(--slider-track) / 2);
    }
    /* The dot marks an end the value hasn't reached. */
    .mica-slider-track:not(.active)::after {
      content: "";
      position: absolute;
      top: calc(50% - 2px);
      right: calc(var(--slider-track) / 2 - 2px);
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--slider-dot);
    }
    .mica-slider-track:first-child:not(.active)::after {
      right: auto;
      left: calc(var(--slider-track) / 2 - 2px);
    }
    .mica-slider-thumb {
      display: block;
      width: 4px;
      height: var(--slider-handle);
      border-radius: var(--mica-shape-full);
      background: var(--mica-primary);
      cursor: grab;
      transition: width var(--mica-duration-short2) var(--mica-easing-standard);
    }
    /* Easier to grab than it looks. */
    .mica-slider-thumb::before {
      content: "";
      position: absolute;
      inset: 0 -10px;
    }
    .mica-slider-thumb:active {
      width: 2px;
      cursor: grabbing;
    }
    .mica-slider-thumb:focus-visible {
      width: 2px;
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-slider[data-disabled] {
      cursor: not-allowed;
    }
    .mica-slider[data-disabled] :is(.mica-slider-track, .mica-slider-thumb) {
      --slider-dot: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      background: color-mix(in srgb, var(--mica-on-surface) 12%, transparent);
      cursor: not-allowed;
    }
    .mica-slider[data-disabled] :is(.active, .mica-slider-thumb) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
    }
  }
</style>
