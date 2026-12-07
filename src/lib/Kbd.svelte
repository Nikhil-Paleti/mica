<script lang="ts">
  interface Props {
    /** Keys in order. Each one is drawn as its own cap: ["⌘", "K"]. */
    keys: string | string[];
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

  const caps = $derived(Array.isArray(keys) ? keys : [keys]);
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
  class="kbd {variant} {size} {className}"
  aria-label={caps.map((key) => spoken[key] ?? key).join(" ")}
>
  {#each caps as key, index (index)}
    <span class="cap" aria-hidden="true">{key}</span>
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
