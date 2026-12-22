<script lang="ts" module>
  import type { Accent } from "../foundations/accents";

  /** The colors' names. Pass any of them in `labels`. */
  export type AccentPickerLabels = Record<Accent, string>;

  const english: AccentPickerLabels = {
    blue: "Blue",
    violet: "Violet",
    magenta: "Magenta",
    red: "Red",
    orange: "Orange",
    yellow: "Yellow",
    green: "Green",
    cyan: "Cyan",
  };
</script>

<script lang="ts">
  import { RadioGroup } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { accents } from "../foundations/accents";
  import Icon from "../icons/Icon.svelte";
  import { withLabels } from "../utils/locale";
  import Field, { joinIds } from "./Field.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onchange"
  > & {
    /**
     * The chosen accent. Bindable. It only reports the choice: set it as
     * `data-mica-accent` on `<html>` and remember it in your app.
     */
    value?: Accent;
    /** Name of the group. Shown above it unless `hideLabel`. */
    label: string;
    hideLabel?: boolean;
    /** Help under the colors. */
    description?: string;
    /** Submitted with a form under `name`. */
    name?: string;
    disabled?: boolean;
    onchange?: (value: Accent) => void;
    /**
     * The colors' names, for another language; each one left out stays
     * English: `blue`, `violet`, `magenta`, `red`, `orange`, `yellow`,
     * `green`, `cyan`.
     */
    labels?: Partial<AccentPickerLabels>;
    /** The radiogroup element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
    class?: ClassValue;
  };

  let {
    value = $bindable(),
    label,
    hideLabel = false,
    description,
    name,
    disabled = false,
    onchange,
    labels,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const names = $derived(withLabels(english, labels));
</script>

<Field
  {label}
  {hideLabel}
  {description}
  mode="text"
  class={["mica-accent-picker", className]}
>
  {#snippet children({ labelId, describedBy })}
    <RadioGroup.Root
      {...rest as RadioGroup.RootProps}
      bind:ref
      value={value ?? ""}
      onValueChange={(next) => {
        value = next as Accent;
        onchange?.(value);
      }}
      orientation="horizontal"
      {name}
      {disabled}
      loop
      aria-labelledby={joinIds(labelId, rest["aria-labelledby"])}
      aria-describedby={joinIds(describedBy, rest["aria-describedby"])}
    >
      {#snippet child({ props })}
        <div {...props} class="mica-accent-picker-options">
          {#each accents as accent (accent)}
            <RadioGroup.Item value={accent}>
              {#snippet child({ props, checked })}
                <button
                  {...props}
                  class="mica-accent-picker-option"
                  aria-label={names[accent]}
                  title={names[accent]}
                  onkeydown={(event) => {
                    // Arrows choose within the group, not app shortcuts.
                    if (event.key.startsWith("Arrow")) event.stopPropagation();
                    (
                      props.onkeydown as
                        ((e: KeyboardEvent) => void) | undefined
                    )?.(event);
                  }}
                >
                  <!-- Both attributes: accents.css gives it this accent's colors, in the theme around it. -->
                  <span
                    class="mica-accent-picker-swatch"
                    data-mica-accent={accent}
                    data-theme=""
                  >
                    {#if checked}<Icon name="check" size="xl" />{/if}
                  </span>
                </button>
              {/snippet}
            </RadioGroup.Item>
          {/each}
        </div>
      {/snippet}
    </RadioGroup.Root>
  {/snippet}
</Field>

<style>
  @layer mica {
    /* A 40px circle in each 48px target, pulled out so the first circle
       lines up with the label. */
    .mica-accent-picker-options {
      display: flex;
      flex-wrap: wrap;
      margin: calc((var(--mica-control-md) - var(--mica-control-lg)) / 2);
      margin-bottom: 0;
    }
    .mica-accent-picker-option {
      display: grid;
      place-items: center;
      width: var(--mica-control-lg);
      height: var(--mica-control-lg);
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
    }
    /* The color is the content here, so high contrast keeps it. */
    .mica-accent-picker-swatch {
      display: grid;
      place-items: center;
      width: var(--mica-control-md);
      height: var(--mica-control-md);
      border-radius: 50%;
      background: var(--mica-primary);
      color: var(--mica-on-primary);
      forced-color-adjust: none;
      transition: background-color var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .mica-accent-picker-option:hover:not(:disabled) .mica-accent-picker-swatch {
      background: color-mix(
        in srgb,
        var(--mica-on-primary) var(--mica-state-hover),
        var(--mica-primary)
      );
    }
    .mica-accent-picker-option:active:not(:disabled)
      .mica-accent-picker-swatch {
      background: color-mix(
        in srgb,
        var(--mica-on-primary) var(--mica-state-pressed),
        var(--mica-primary)
      );
    }
    .mica-accent-picker-option:focus-visible {
      outline: none;
    }
    .mica-accent-picker-option:focus-visible .mica-accent-picker-swatch {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-accent-picker-option:disabled {
      opacity: var(--mica-disabled-opacity);
      cursor: not-allowed;
    }
  }
</style>
