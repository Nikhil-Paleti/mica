<!--
  A small bar of time spent against an estimate, for a row or a card. Past
  the estimate the overrun takes the danger color, with a tick at the
  estimate. Draws on the same track as CapacityMeter.
-->
<script lang="ts" module>
  /**
   * The words an EstimateBar says of its own, given amounts as `format`
   * writes them. Pass any of them in `labels`.
   */
  export interface EstimateBarLabels {
    /** Said with an estimate. */
    spent: (spent: string, limit: string) => string;
    /** Said with no estimate. */
    unset: (spent: string) => string;
    over: (over: string) => string;
  }
</script>

<script lang="ts">
  import { colorValue } from "../foundations/color";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { formatNumber, withLabels } from "../utils/locale";
  import MeterTrack from "./MeterTrack.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLSpanElement>,
    "class" | "children" | "color"
  > & {
    /** Amount spent so far. */
    value: number;
    /** The estimate. Leave it out when there is none: the bar is an outline and the text gives the amount alone. */
    limit?: number;
    /** What it measures, for screen readers ("Time on ENG-12"). */
    label: string;
    /** Color of the amount spent: a label hue, a state or any CSS color. Default the accent. */
    color?: string;
    /** Write the amounts beside the bar ("1h 10m / 2h"). Default true. */
    text?: boolean;
    /** How an amount is written. Default as is, or in `locale`; `formatDuration` for minutes. */
    format?: (amount: number) => string;
    /** Language the amounts are written in when there's no `format` ("de"). */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `spent`: (spent, limit) => "1h spent of 2h estimated"; `unset`: (spent)
     * => "1h spent, no estimate"; `over`: (over) => "10m over".
     */
    labels?: Partial<EstimateBarLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    value,
    limit,
    label,
    color,
    text = true,
    format: ownFormat,
    locale,
    labels,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const format = $derived(
    ownFormat ?? ((amount: number) => formatNumber(amount, locale)),
  );
  const words = $derived(
    withLabels<EstimateBarLabels>(
      {
        spent: (spent, limit) => `${spent} spent of ${limit} estimated`,
        unset: (spent) => `${spent} spent, no estimate`,
        over: (over) => `${over} over`,
      },
      labels,
    ),
  );
  const estimate = $derived(limit);
  const spent = $derived(Math.max(0, value));
  const over = $derived(estimate === undefined ? 0 : spent - estimate);
  const shown = $derived(
    estimate === undefined
      ? format(spent)
      : `${format(spent)} / ${format(estimate)}`,
  );
  const spoken = $derived(
    estimate === undefined
      ? words.unset(format(spent))
      : [
          words.spent(format(spent), format(estimate)),
          over > 0 ? words.over(format(over)) : "",
        ]
          .filter(Boolean)
          .join(", "),
  );
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-estimate-bar", className]}
  class:over={over > 0}
  role={estimate === undefined ? "img" : "meter"}
  aria-label={estimate === undefined ? `${label}: ${spoken}` : label}
  aria-valuemin={estimate === undefined ? undefined : 0}
  aria-valuemax={estimate === undefined ? undefined : Math.max(estimate, spent)}
  aria-valuenow={estimate === undefined ? undefined : spent}
  aria-valuetext={estimate === undefined ? undefined : spoken}
  style:--meter={colorValue(color)}
>
  <span class="mica-estimate-bar-track">
    <MeterTrack
      value={spent}
      limit={estimate}
      unset={estimate === undefined}
      height={4}
    />
  </span>
  {#if text}<span class="mica-estimate-bar-amount" aria-hidden="true">
      {shown}
    </span>{/if}
</span>

<style>
  @layer mica {
    .mica-estimate-bar {
      display: inline-flex;
      align-items: center;
      flex-shrink: 0;
      gap: var(--mica-space-2);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .mica-estimate-bar-track {
      flex: 0 0 auto;
      width: 4rem;
    }
    .over .mica-estimate-bar-amount {
      color: var(--mica-danger-text);
    }
  }
</style>
