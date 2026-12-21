<script lang="ts" module>
  /** The words a ProgressCount shows of its own. Pass any of them in `labels`. */
  export interface ProgressCountLabels {
    /** The long text and the hover title, given the counts as written. */
    done: (value: string, max: string) => string;
  }
</script>

<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import ProgressBar from "./ProgressBar.svelte";
  import { formatNumber, withLabels } from "../utils/locale";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> & {
    /** How many are done. */
    value?: number;
    /** How many there are. */
    max?: number;
    /** What is being counted, for screen readers ("Sub-tasks of ENG-4"). */
    label: string;
    /** short: "1/3" next to a row. long: "1 of 3 done" on a card or panel. */
    format?: "short" | "long";
    /** Bar width in px; "fill" stretches to the space it is given. */
    width?: number | "fill";
    /** Language the counts are written in ("de"). */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `done`: (value, max) => "1 of 3 done".
     */
    labels?: Partial<ProgressCountLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    value,
    max,
    label,
    format = "short",
    width = 36,
    locale,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<ProgressCountLabels>(
      { done: (value, max) => `${value} of ${max} done` },
      labels,
    ),
  );

  const done = $derived(value ?? 0);
  const total = $derived(max ?? 0);
  const finished = $derived(total > 0 && done >= total);
  const long = $derived(
    words.done(formatNumber(done, locale), formatNumber(total, locale)),
  );
  const text = $derived(
    format === "short"
      ? `${formatNumber(done, locale)}/${formatNumber(total, locale)}`
      : long,
  );
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-progress-count", className]}
  class:fill={width === "fill"}
  class:finished
  title={long}
  style:--bar={width === "fill" ? undefined : `${width}px`}
>
  <ProgressBar
    value={done}
    max={total}
    {label}
    size="sm"
    color={finished ? "var(--mica-ok-solid)" : undefined}
  />
  <span class="mica-progress-count-text" aria-hidden="true">{text}</span>
</span>

<style>
  @layer mica {
    .mica-progress-count {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
    }
    .mica-progress-count > :global(.mica-progress-bar) {
      width: var(--bar);
    }
    .fill {
      display: flex;
      flex: 1;
    }
    .fill > :global(.mica-progress-bar) {
      flex: 1;
      width: auto;
    }
    .mica-progress-count-text {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .finished .mica-progress-count-text {
      color: var(--mica-ok-text);
    }
  }
</style>
