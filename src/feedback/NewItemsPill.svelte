<script lang="ts" module>
  import type { PluralForms } from "../utils/locale";

  /**
   * The pill's text, given the count as written ("3", "99+"): a form for
   * each plural form the language needs, `other` for the rest.
   */
  export type NewItemsPillLabels = PluralForms<(count: string) => string>;
</script>

<script lang="ts">
  import "../utils/touch-target.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";
  import { formatNumber, plural, withLabels } from "../utils/locale";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onclick"
  > & {
    /** How many new items wait above. Nothing shows at 0. */
    count: number;
    /**
     * What they are, to read "3 new posts". Leave it out for "3 new". It
     * reads the same for one ("1 new posts"): give `labels` to say one
     * properly.
     */
    noun?: string;
    /** Language the count is written in and its plural chosen by ("de"). */
    locale?: string;
    /**
     * The text in each plural form, to say one properly or for another
     * language, e.g. `{ one: (n) => n + " new post", other: (n) => n + " new
     * posts" }`. Forms left out use `other`, which by default is the count,
     * "new" and `noun`.
     */
    labels?: Partial<NewItemsPillLabels>;
    /** Show them: put them in the list and scroll to the top. */
    onclick: () => void;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    count,
    noun,
    locale,
    labels,
    onclick,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<NewItemsPillLabels>(
      { other: (count) => `${count} new${noun ? ` ${noun}` : ""}` },
      labels,
    ),
  );
  const text = $derived(
    count > 0
      ? plural(
          count,
          words,
          locale,
        )(
          count > 99
            ? `${formatNumber(99, locale)}+`
            : formatNumber(count, locale),
        )
      : "",
  );
</script>

<!-- Sticks to the top of the scrolling list, over the rows, taking no room. -->
<div
  {...rest}
  bind:this={ref}
  class={["mica-new-items-pill", className]}
  role="status"
>
  {#if count > 0}
    <button
      type="button"
      class="mica-new-items-pill-pill mica-touch-target"
      {onclick}
    >
      <Icon name="arrow-up" size={18} />
      {text}
    </button>
  {/if}
</div>

<style>
  @layer mica {
    .mica-new-items-pill {
      position: sticky;
      top: var(--mica-space-2);
      z-index: var(--mica-z-sticky);
      display: flex;
      justify-content: center;
      height: 0;
      overflow: visible;
    }
    .mica-new-items-pill-pill {
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-2);
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-6) 0 var(--mica-space-4);
      border: 0;
      border-radius: var(--mica-shape-full);
      background: var(--mica-app-accent);
      box-shadow: var(--mica-elevation-3);
      color: var(--mica-on-app-accent);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      cursor: pointer;
      animation: enter
        max(var(--mica-duration-short4), var(--mica-reduced-fade))
        var(--mica-easing-emphasized-decelerate);
    }
    /* Material's filled button, floating: state layers of its label color. */
    .mica-new-items-pill-pill:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-app-accent) var(--mica-state-hover),
        var(--mica-app-accent)
      );
      box-shadow: var(--mica-elevation-4);
    }
    .mica-new-items-pill-pill:active {
      background: color-mix(
        in srgb,
        var(--mica-on-app-accent) var(--mica-state-pressed),
        var(--mica-app-accent)
      );
      box-shadow: var(--mica-elevation-3);
    }
    .mica-new-items-pill-pill:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    @keyframes enter {
      from {
        opacity: 0;
        transform: translateY(calc(-8px * var(--mica-motion)));
      }
    }
  }
</style>
