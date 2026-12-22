<script lang="ts" module>
  /** The words a Kbd shows and says of its own. Pass any of them in `labels`. */
  export interface KbdLabels {
    /** Between the steps of a sequence, shown and said. */
    then: string;
    /** Spoken names of symbol keys ("⌘": "Command"), merged over the English ones. */
    keys: Record<string, string>;
  }
</script>

<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { withLabels } from "../utils/locale";

  type Props = Omit<HTMLAttributes<HTMLElement>, "class" | "children"> & {
    /**
     * Keys in order. Each one is drawn as its own cap: ["⌘", "K"].
     * A list of lists is a sequence pressed one after another, drawn with
     * "then" between: [["G"], ["I"]] is G then I.
     */
    keys: string | string[] | string[][];
    /** solid (default) for hints in menus and tooltips, outline on plain pages. */
    variant?: "solid" | "outline";
    size?: "sm" | "md";
    /**
     * Its own words, for another language; each one left out stays English.
     * `then`: "then"; `keys`: spoken names of symbols, e.g. `{ "⌘": "Befehl",
     * "↵": "Eingabe" }` (Command, Shift, Option, Control, Enter, Backspace,
     * Escape, Up, Down, Left, Right).
     */
    labels?: Partial<KbdLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
  };

  let {
    keys,
    variant = "solid",
    size = "sm",
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const steps = $derived.by((): string[][] => {
    if (!Array.isArray(keys)) return [[keys]];
    if (keys.some(Array.isArray))
      return keys.map((step) => (Array.isArray(step) ? step : [step]));
    return [keys as string[]];
  });
  const english: Record<string, string> = {
    "⌘": "Command",
    "⇧": "Shift",
    "⌥": "Option",
    "⌃": "Control",
    "↵": "Enter",
    "⌫": "Backspace",
    "⎋": "Escape",
    "↑": "Up",
    "↓": "Down",
    "←": "Left",
    "→": "Right",
  };
  const words = $derived(
    withLabels(
      { then: "then", keys: { ...english, ...labels?.keys } },
      labels && { then: labels.then },
    ),
  );
  const spoken = $derived(words.keys);
</script>

<!-- role="img" so the spoken name is read: a bare <kbd> has no role, and
     screen readers skip an aria-label there (the caps are hidden from them). -->
<kbd
  {...rest}
  bind:this={ref}
  class={["mica-kbd", variant, size, className]}
  role="img"
  aria-label={steps
    .map((step) => step.map((key) => spoken[key] ?? key).join(" "))
    .join(` ${words.then} `)}
>
  {#each steps as step, s (s)}
    {#if s > 0}<span class="mica-kbd-then" aria-hidden="true">
        {words.then}
      </span>{/if}
    {#each step as key, index (index)}
      <span class="mica-kbd-cap" aria-hidden="true">{key}</span>
    {/each}
  {/each}
</kbd>

<style>
  @layer mica {
    .mica-kbd {
      display: inline-flex;
      flex: none;
      gap: 2px;
      padding: 0;
      border: 0;
      background: none;
      font: inherit;
      vertical-align: middle;
    }
    .mica-kbd-cap {
      display: inline-grid;
      place-items: center;
      min-width: var(--mica-chip-sm);
      height: var(--mica-chip-sm);
      padding: 0 var(--mica-space-1);
      border-radius: var(--mica-shape-extra-small);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      font-variant-numeric: tabular-nums;
    }
    .mica-kbd-then {
      align-self: center;
      padding: 0 2px;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
    .md .mica-kbd-then {
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .md .mica-kbd-cap {
      min-width: var(--mica-chip-md);
      height: var(--mica-chip-md);
      padding: 0 6px;
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
    }
    .solid .mica-kbd-cap {
      background: var(--mica-surface-container-highest);
    }
    .outline .mica-kbd-cap {
      border: var(--mica-line-width) solid var(--mica-outline);
      border-bottom-width: var(--mica-line-width-strong);
    }
  }
</style>
