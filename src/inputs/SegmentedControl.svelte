<script lang="ts" generics="T">
  import type { Option } from "../utils/option";
  import { RadioGroup } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Kbd from "../display/Kbd.svelte";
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
            {#snippet child({ props })}
              <button
                {...itemProps(props)}
                class="mica-segmented-control-segment"
                aria-label={iconOnly ? option.label : undefined}
                title={iconOnly ? option.label : undefined}
              >
                {#if icon}<span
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
    .mica-segmented-control {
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
    .fill .mica-segmented-control-segment {
      flex: 1;
    }
    .mica-segmented-control-segment {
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
    .sm .mica-segmented-control-segment {
      height: calc(var(--mica-control-sm) - 8px);
      padding: 0 var(--mica-space-2);
      border-radius: var(--mica-radius-xs);
      font-size: var(--mica-font-size-sm);
    }
    .mica-segmented-control-segment:hover:not(
        :disabled,
        [data-state="checked"]
      ) {
      color: var(--mica-text);
    }
    .mica-segmented-control-segment[data-state="checked"] {
      background: light-dark(var(--mica-raised), var(--mica-muted));
      box-shadow: var(--mica-shadow-mini);
      color: var(--mica-text);
    }
    .mica-segmented-control-segment:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    .mica-segmented-control-segment:disabled {
      color: var(--mica-text-disabled);
      cursor: not-allowed;
    }
    .mica-segmented-control-text {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mica-segmented-control-icon {
      display: inline-flex;
      width: var(--mica-icon-sm);
      height: var(--mica-icon-sm);
    }
    .mica-segmented-control-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    /* The hint is the segment's key, a cap like NavItem's; no keyboard on touch screens. */
    .mica-segmented-control :global(.mica-segmented-control-hint) {
      margin-right: -4px;
      box-shadow: none;
    }
    @media (hover: none) {
      .mica-segmented-control :global(.mica-segmented-control-hint) {
        display: none;
      }
    }
  }
</style>
