<script lang="ts" generics="T">
  import "../utils/touch-target.css";
  import type { Option } from "../utils/option";
  import { RadioGroup } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Kbd from "../display/Kbd.svelte";
  import Icon from "../icons/Icon.svelte";
  import Field, { joinIds } from "./Field.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > & {
    options: Option<T>[];
    /** The chosen value. Bindable. */
    value?: T;
    /** What it chooses ("Space"). Read by screen readers; shown above with `showLabel`. */
    label: string;
    /**
     * Show the label above the control, styled like a TextField's. Hidden by
     * default for now (it still names the control for screen readers). The
     * plan for a later release: the label shows by default, like every text-like field,
     * and `hideLabel` is the way to hide it, so `showLabel` goes.
     */
    showLabel?: boolean;
    /**
     * Hide the label visually; it still names the control. Wins over
     * `showLabel`, so `hideLabel={false}` shows it too. Pass it now where the
     * label should stay hidden once labels show by default.
     */
    hideLabel?: boolean;
    size?: "sm" | "md";
    /** Segments share the width equally (sidebars), instead of fitting their text. */
    fill?: boolean;
    /** Leading content for a segment, e.g. an icon. */
    icon?: Snippet<[Option<T>]>;
    /** Show only the icon; the label becomes the segment's name. */
    iconOnly?: boolean;
    onchange?: (value: T) => void;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  };

  let {
    options,
    value = $bindable(),
    label,
    showLabel = false,
    hideLabel,
    size = "md",
    fill = false,
    icon,
    iconOnly = false,
    onchange,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  /** `hideLabel` is the newer prop, so it decides when both are given. */
  const labelShown = $derived(hideLabel === undefined ? showLabel : !hideLabel);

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
    {...rest as RadioGroup.RootProps}
    bind:ref
    value={current >= 0 ? String(current) : ""}
    onValueChange={choose}
    orientation="horizontal"
    loop
    aria-label={labelledBy ? undefined : label}
    aria-labelledby={joinIds(labelledBy, rest["aria-labelledby"])}
  >
    {#snippet child({ props })}
      <div
        {...props}
        class={["mica-segmented-control", size, className]}
        class:fill
      >
        {#each options as option, index (index)}
          <RadioGroup.Item value={String(index)} disabled={option.disabled}>
            {#snippet child({ props, checked })}
              <button
                {...itemProps(props)}
                class="mica-segmented-control-segment mica-touch-target"
                aria-label={iconOnly ? option.label : undefined}
                title={iconOnly ? option.label : undefined}
              >
                <!-- The chosen segment shows Material's check, in place of its icon when it has a label; shared widths leave it out, as Material does where space is short. -->
                {#if checked && !iconOnly && !fill}<span
                    class="mica-segmented-control-icon"
                    aria-hidden="true"
                  >
                    <Icon name="check" />
                  </span>{:else if icon}<span
                    class="mica-segmented-control-icon"
                    aria-hidden="true"
                  >
                    {@render icon(option)}
                  </span>{/if}
                {#if !iconOnly}<span class="mica-segmented-control-text">
                    {option.label}
                  </span>{/if}
                {#if option.hint && !iconOnly}<Kbd
                    keys={option.hint}
                    class="mica-segmented-control-hint"
                    aria-hidden="true"
                  />{/if}
              </button>
            {/snippet}
          </RadioGroup.Item>
        {/each}
      </div>
    {/snippet}
  </RadioGroup.Root>
{/snippet}

{#if labelShown}
  <Field {label} mode="text" class="mica-segmented-field">
    {#snippet children({ labelId })}{@render control(labelId)}{/snippet}
  </Field>
{:else}
  {@render control()}
{/if}

<style>
  @layer mica {
    /* Material 3's segmented button: 40 high, a 1px outline around full
       corners, label-large, segments split by the outline. The chosen
       segment is secondary-container with its on-color and a check. */
    .mica-segmented-control {
      display: inline-flex;
      max-width: 100%;
      border: var(--mica-line-width) solid var(--mica-outline);
      border-radius: var(--mica-shape-full);
    }
    .fill {
      display: flex;
    }
    .fill .mica-segmented-control-segment {
      flex: 1;
      min-width: 0;
    }
    .mica-segmented-control-segment {
      --segment-container: transparent;
      --segment-label: var(--mica-on-surface);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--mica-space-2);
      min-width: var(--mica-control-lg);
      height: calc(var(--mica-control-md) - 2 * var(--mica-line-width));
      padding: 0 var(--mica-space-3);
      border: 0;
      border-radius: 0;
      background: var(--segment-container);
      color: var(--segment-label);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color var(--mica-duration-short2) var(--mica-easing-standard),
        color var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-segmented-control-segment:not(:first-child) {
      border-left: var(--mica-line-width) solid var(--mica-outline);
    }
    .mica-segmented-control-segment:first-child {
      border-start-start-radius: var(--mica-shape-full);
      border-end-start-radius: var(--mica-shape-full);
      padding-left: var(--mica-space-4);
    }
    .mica-segmented-control-segment:last-child {
      border-start-end-radius: var(--mica-shape-full);
      border-end-end-radius: var(--mica-shape-full);
      padding-right: var(--mica-space-4);
    }
    .sm .mica-segmented-control-segment {
      min-width: var(--mica-control-md);
      height: calc(var(--mica-control-sm) - 2 * var(--mica-line-width));
      gap: var(--mica-space-1);
      padding: 0 var(--mica-space-2);
    }
    .sm .mica-segmented-control-segment:first-child {
      padding-left: var(--mica-space-3);
    }
    .sm .mica-segmented-control-segment:last-child {
      padding-right: var(--mica-space-3);
    }
    .mica-segmented-control-segment[data-state="checked"] {
      --segment-container: var(--mica-secondary-container);
      --segment-label: var(--mica-on-secondary-container);
    }
    .mica-segmented-control-segment:hover:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--segment-label) var(--mica-state-hover),
        var(--segment-container)
      );
    }
    .mica-segmented-control-segment:active:not(:disabled) {
      background: color-mix(
        in srgb,
        var(--segment-label) var(--mica-state-pressed),
        var(--segment-container)
      );
    }
    .mica-segmented-control-segment:focus-visible {
      position: relative;
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-segmented-control-segment:disabled {
      opacity: 1;
      color: color-mix(
        in srgb,
        var(--mica-on-surface) calc(var(--mica-disabled-opacity) * 100%),
        transparent
      );
      cursor: not-allowed;
    }
    .mica-segmented-control-text {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* Material's 18px icon; an Icon left at its default size takes it. */
    .mica-segmented-control-icon {
      --mica-icon-md: var(--mica-icon-button);
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: var(--mica-icon-button);
      height: var(--mica-icon-button);
    }
    .mica-segmented-control-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    /* The hint is the segment's key, a cap like NavItem's; no keyboard on touch screens. */
    .mica-segmented-control :global(.mica-segmented-control-hint) {
      margin-right: calc(-1 * var(--mica-space-1));
      box-shadow: none;
    }
    @media (hover: none) {
      .mica-segmented-control :global(.mica-segmented-control-hint) {
        display: none;
      }
    }
  }
</style>
