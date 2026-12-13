<script lang="ts" module>
  /** The words a ProgressCount shows of its own. Pass any of them in `labels`. */
  export interface ProgressCountLabels {
    /** The long text and the hover title, given the counts as written. */
    done: (value: string, max: string) => string;
  }
</script>

<script lang="ts">
  import ProgressBar from "./ProgressBar.svelte";
  import { formatNumber, withLabels } from "../utils/locale";

  interface Props {
    /** How many are done. */
    value?: number;
    /** How many there are. */
    max?: number;
    /** @deprecated Use `value`; `done` goes in 0.14. */
    done?: number;
    /** @deprecated Use `max`; `total` goes in 0.14. */
    total?: number;
    /** What is being counted, for screen readers ("Sub-tasks of WRK-4"). */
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
    class?: string;
  }

  let {
    value,
    max,
    done: oldDone,
    total: oldTotal,
    label,
    format = "short",
    width = 36,
    locale,
    labels,
    class: className = "",
  }: Props = $props();

  const words = $derived(
    withLabels<ProgressCountLabels>(
      { done: (value, max) => `${value} of ${max} done` },
      labels,
    ),
  );

  const done = $derived(value ?? oldDone ?? 0);
  const total = $derived(max ?? oldTotal ?? 0);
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
  class="mica-progress-count progress-count {className}"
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
  <span class="text" aria-hidden="true">{text}</span>
</span>

<style>
  .progress-count {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .progress-count > :global(.bar) {
    width: var(--bar);
  }
  .fill {
    display: flex;
    flex: 1;
  }
  .fill > :global(.bar) {
    flex: 1;
    width: auto;
  }
  .text {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .finished .text {
    color: var(--mica-ok-text);
  }
</style>
