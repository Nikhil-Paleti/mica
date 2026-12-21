<script lang="ts" module>
  /** The words a ParentLine says of its own. Pass any of them in `labels`. */
  export interface ParentLineLabels {
    /** Its spoken name, given the parent's tag and title. */
    name: (tag: string, title: string) => string;
  }
</script>

<!--
  "↳ ENG-3 Ship the beta" under an item that has a parent, as a link or
  button that opens the parent. Use it where a child item shows away from
  its parent (search results, another group, a filtered list); leave it out
  where the child sits right under its parent.
-->
<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children" | "title" | "onclick"
  > & {
    /** The parent's short id ("OPS-3"). */
    tag: string;
    /** The parent's title. Cut with an ellipsis when long; the full text shows on hover. */
    title: string;
    /** Opens the parent as a link. */
    href?: string;
    /** Opens the parent. With neither href nor onclick the line is plain text. */
    onclick?: (event: MouseEvent) => void;
    /** Longest it may grow, in px. It also never grows past the element that holds it. */
    maxWidth?: number;
    /**
     * Its own words, for another language; each one left out stays English.
     * `name`: (tag, title) => `Sub-task of ${tag}, ${title}`.
     */
    labels?: Partial<ParentLineLabels>;
    class?: ClassValue;
    /** The root element (a link with `href`, a button with `onclick`, else a span), for focusing or measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
  };

  let {
    tag,
    title,
    href,
    onclick,
    maxWidth = 240,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<ParentLineLabels>(
      { name: (tag, title) => `Sub-task of ${tag}, ${title}` },
      labels,
    ),
  );
  const name = $derived(words.name(tag, title));
</script>

{#snippet line()}
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4 3v5.5A1.5 1.5 0 0 0 5.5 10H12M9.5 7.5 12 10l-2.5 2.5" />
  </svg>
  <span class="mica-parent-line-tag">{tag}</span>
  <span class="mica-parent-line-title">{title}</span>
{/snippet}

{#if href !== undefined}
  <a
    {...rest}
    bind:this={ref}
    class={["mica-parent-line open", className]}
    {href}
    {onclick}
    aria-label={name}
    title={name}
    style:--max-width="{maxWidth}px"
  >
    {@render line()}
  </a>
{:else if onclick}
  <button
    type="button"
    {...rest}
    bind:this={ref}
    class={["mica-parent-line open", className]}
    {onclick}
    aria-label={name}
    title={name}
    style:--max-width="{maxWidth}px"
  >
    {@render line()}
  </button>
{:else}
  <span
    {...rest}
    bind:this={ref}
    class={["mica-parent-line", className]}
    role="note"
    aria-label={name}
    title={name}
    style:--max-width="{maxWidth}px"
  >
    {@render line()}
  </span>
{/if}

<style>
  @layer mica {
    /* Supporting text: body-medium on-surface-variant, with a 20px glyph.
       Never wider than what holds it, so a long title ends in an ellipsis
       there instead of running past its edge and being cut mid-letter. */
    .mica-parent-line {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-1);
      min-width: 0;
      max-width: min(var(--max-width), 100%);
      margin: 0 calc(-1 * var(--mica-space-1));
      padding: 0 var(--mica-space-1);
      border: 0;
      border-radius: var(--mica-shape-extra-small);
      background: none;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      text-align: left;
      text-decoration: none;
    }
    .open {
      cursor: pointer;
    }
    .open:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-on-surface);
    }
    .open:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .open:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    svg {
      flex: none;
      width: var(--mica-icon-lg);
      height: var(--mica-icon-lg);
      fill: none;
      stroke: currentColor;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-width: var(--mica-icon-stroke);
    }
    .mica-parent-line-tag {
      flex: none;
      font: var(--mica-type-label-medium);
      font-family: var(--mica-font-mono);
      letter-spacing: 0;
    }
    .mica-parent-line-title {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
