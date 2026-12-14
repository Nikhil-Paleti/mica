<script lang="ts">
  interface Props {
    /**
     * Keys in order. Each one is drawn as its own cap: ["⌘", "K"].
     * A list of lists is a sequence pressed one after another, drawn with
     * "then" between: [["G"], ["I"]] is G then I.
     */
    keys: string | string[] | string[][];
    /** solid (default) for hints in menus and buttons, outline on plain pages. */
    variant?: "solid" | "outline";
    size?: "sm" | "md";
    class?: string;
  }

  let {
    keys,
    variant = "solid",
    size = "sm",
    class: className = "",
  }: Props = $props();

  const steps = $derived.by((): string[][] => {
    if (!Array.isArray(keys)) return [[keys]];
    if (keys.some(Array.isArray))
      return keys.map((step) => (Array.isArray(step) ? step : [step]));
    return [keys as string[]];
  });
  const spoken: Record<string, string> = {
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
</script>

<kbd
  class="mica-kbd kbd {variant} {size} {className}"
  aria-label={steps
    .map((step) => step.map((key) => spoken[key] ?? key).join(" "))
    .join(" then ")}
>
  {#each steps as step, s (s)}
    {#if s > 0}<span class="then" aria-hidden="true">then</span>{/if}
    {#each step as key, index (index)}
      <span class="cap" aria-hidden="true">{key}</span>
    {/each}
  {/each}
</kbd>

<style>
  .kbd {
    display: inline-flex;
    flex: none;
    gap: 2px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    vertical-align: middle;
  }
  .cap {
    display: inline-grid;
    place-items: center;
    min-width: 18px;
    height: 18px;
    padding: 0 4px;
    border-radius: var(--mica-radius-xs);
    color: var(--mica-text-2);
    font: var(--mica-weight-medium) var(--mica-font-size-xs) / 1
      var(--mica-font-sans);
    font-variant-numeric: tabular-nums;
  }
  .then {
    align-self: center;
    padding: 0 2px;
    color: var(--mica-text-3);
    font: var(--mica-weight-regular) var(--mica-font-size-xs) / 1
      var(--mica-font-sans);
  }
  .md .then {
    font-size: var(--mica-font-size-sm);
  }
  .md .cap {
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    font-size: var(--mica-font-size-sm);
  }
  .solid .cap {
    background: var(--mica-gray-4);
  }
  .outline .cap {
    border: var(--mica-line-width) solid var(--mica-line-strong);
    border-bottom-width: var(--mica-line-width-strong);
  }
</style>
