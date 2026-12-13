<script lang="ts" module>
  import type { LabelHue, StateTone } from "../foundations/color";

  export type BadgeColor = LabelHue | StateTone;
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { colorShades } from "../foundations/color";

  interface Props {
    /** A label hue, a state (ok, warn, danger, info), or any CSS color (a project's own color). Default gray. */
    color?: BadgeColor | (string & {});
    /** dot (default): a colored dot on a soft fill with normal text. soft: tinted text, no dot. outline: a hairline, for counts and states. */
    variant?: "dot" | "soft" | "outline";
    size?: "sm" | "md";
    /** Set the text in Geist Mono, for short codes and keys (WRK, PER, v0.9). */
    mono?: boolean;
    /** Replaces the dot, e.g. a status icon. */
    icon?: Snippet;
    /** Shows an x that calls this. Name it with `removeLabel`. */
    onremove?: () => void;
    removeLabel?: string;
    children: Snippet;
    class?: string;
  }

  let {
    color = "gray",
    variant = "dot",
    size = "md",
    mono = false,
    icon,
    onremove,
    removeLabel = "Remove",
    children,
    class: className = "",
  }: Props = $props();

  const shades = $derived(colorShades(color));
</script>

<span
  class="mica-badge badge {variant} {size} {className}"
  class:mono
  style:--hue={shades.fill}
  style:--hue-soft={shades.soft}
  style:--hue-text={shades.text}
>
  {#if icon}
    <span class="icon" aria-hidden="true">{@render icon()}</span>
  {:else if variant === "dot"}
    <i class="dot" aria-hidden="true"></i>
  {/if}
  <span class="text">{@render children()}</span>
  {#if onremove}
    <button
      type="button"
      class="remove"
      aria-label={removeLabel}
      onclick={onremove}
    >
      <svg
        width="10"
        height="10"
        viewBox="0 0 10 10"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="m2 2 6 6M8 2 2 8" />
      </svg>
    </button>
  {/if}
</span>

<style>
  .badge {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    height: var(--mica-chip-md);
    padding: 0 var(--mica-space-2);
    border-radius: var(--mica-radius-full);
    background: var(--hue-soft);
    color: var(--mica-text);
    font: var(--mica-type-small);
    font-weight: var(--mica-weight-medium);
    line-height: 1;
    white-space: nowrap;
  }
  .sm {
    gap: 5px;
    height: var(--mica-chip-sm);
    padding: 0 6px;
    font-size: var(--mica-font-size-xs);
  }
  .mono {
    font-family: var(--mica-font-mono);
  }
  .soft {
    color: var(--hue-text);
  }
  .outline {
    border: var(--mica-line-width) solid var(--mica-line-strong);
    background: transparent;
    color: var(--mica-text-2);
  }
  /* i: the badge itself also has the class dot, as its variant. */
  i.dot {
    flex: none;
    width: var(--mica-dot-md);
    height: var(--mica-dot-md);
    border-radius: 50%;
    background: var(--hue);
  }
  .sm i.dot {
    width: var(--mica-dot-sm);
    height: var(--mica-dot-sm);
  }
  .icon {
    display: inline-flex;
    width: var(--mica-icon-sm);
    height: var(--mica-icon-sm);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .remove {
    display: grid;
    place-items: center;
    width: var(--mica-icon-md);
    height: var(--mica-icon-md);
    margin-right: calc(-1 * var(--mica-space-1));
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--mica-text-2);
    cursor: pointer;
  }
  .remove:hover {
    background: var(--mica-press);
    color: var(--mica-text);
  }
  .remove:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 0;
  }
</style>
