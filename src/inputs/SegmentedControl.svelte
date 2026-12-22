<script lang="ts" generics="T">
  import "../utils/segments.css";
  import "../utils/touch-target.css";
  import type { Option } from "../utils/option";
  import { RadioGroup } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";
  import ShortcutTip from "../overlays/ShortcutTip.svelte";
  import Field, { joinIds } from "./Field.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > & {
    /** The segments. A `hint` is a segment's key ("B"), shown in a tooltip on hover and keyboard focus. */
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
    /** Leading content for a segment, e.g. an icon. Fill the chosen one's: `filled={option.value === view}`. */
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
        class={["mica-segmented-control mica-segments", size, className]}
        class:fill
      >
        {#each options as option, index (index)}
          <RadioGroup.Item value={String(index)} disabled={option.disabled}>
            {#snippet child({ props, checked })}
              <ShortcutTip
                keys={iconOnly ? undefined : option.hint}
                disabled={option.disabled}
                props={itemProps(props)}
              >
                {#snippet control(props)}
                  <button
                    {...props}
                    class="mica-segmented-control-segment mica-segment mica-touch-target"
                    class:icon-only={iconOnly}
                    aria-label={iconOnly ? option.label : undefined}
                    title={iconOnly ? option.label : undefined}
                  >
                    <!-- A chosen segment with no icon shows a check; shared widths leave it out, as Material does where space is short. -->
                    {#if icon || (checked && !iconOnly && !fill)}<span
                        class="mica-segmented-control-icon"
                        aria-hidden="true"
                      >
                        {#if icon}{@render icon(option)}{:else}<Icon
                            name="check"
                          />{/if}
                      </span>{/if}
                    {#if !iconOnly}<span class="mica-segmented-control-text">
                        {option.label}
                      </span>{/if}
                  </button>
                {/snippet}
              </ShortcutTip>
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
    .fill {
      display: flex;
    }
    /* Shared widths center the text, so the sides only keep it off the edge. */
    .fill .mica-segmented-control-segment {
      --segment-space: var(--mica-space-2);
      flex: 1;
      min-width: 0;
    }
    /* Material's 20px icon; an Icon left at its default size takes it. */
    .mica-segmented-control-icon {
      display: inline-flex;
      flex: none;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
    }
    .mica-segmented-control-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
  }
</style>
