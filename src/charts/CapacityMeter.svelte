<script lang="ts" module>
  /**
   * The words a CapacityMeter shows and says of its own, given amounts as
   * `format` writes them. Pass any of them in `labels`.
   */
  export interface CapacityMeterLabels {
    /** Shown and said when there is no limit. */
    unset: string;
    /** The amount shown against the limit. */
    amount: (used: string, limit: string) => string;
    /** The amount said against the limit. */
    used: (used: string, limit: string) => string;
    /** The amount said with no limit, given `unset`. */
    usedUnset: (used: string, unset: string) => string;
    planned: (planned: string) => string;
    over: (over: string) => string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import { formatNumber, withLabels } from "../utils/locale";
  import { colorValue } from "../foundations/color";
  import MeterTrack from "./MeterTrack.svelte";

  interface Props {
    /** Amount used so far (time tracked this week, seats taken). */
    value: number;
    /** Total expected, used included (tracked plus still planned). Drawn light past `value`. */
    planned?: number;
    /** The limit. Leave it out when none is set: the bar is drawn as an empty outline. */
    limit?: number;
    /** What it measures ("Work this week"). Shown in md; names the meter in both sizes. */
    label: string;
    /** Color of the amount used: a label hue, a state or any CSS color. Default the accent. Past the limit it's always the danger color. */
    color?: string;
    /** md (default): label and numbers above the bar. sm: one line, for a sidebar or a phone. */
    size?: "sm" | "md";
    /** How an amount is written. Default as is, or in `locale`; `formatDuration` for minutes. */
    format?: (amount: number) => string;
    /** Language the amounts are written in when there's no `format` ("de"). */
    locale?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `unset`: "No limit set"; `amount`: (used, limit) => "3 of 5"; `used`:
     * (used, limit) => "3 used of 5"; `usedUnset`: (used, unset) => "3 used,
     * no limit set"; `planned`: (planned) => "4 planned"; `over`: (over) =>
     * "1 over".
     */
    labels?: Partial<CapacityMeterLabels>;
    /** @deprecated Use `labels.unset`; `unsetText` goes in 0.14. */
    unsetText?: string;
    class?: string;
  }

  let {
    value,
    planned,
    limit,
    label,
    color,
    size = "md",
    format: ownFormat,
    locale,
    labels,
    unsetText,
    class: className = "",
  }: Props = $props();

  const format = $derived(
    ownFormat ?? ((amount: number) => formatNumber(amount, locale)),
  );
  /** `labels` is the newer prop, so its words win over `unsetText`. */
  const words = $derived(
    withLabels<CapacityMeterLabels>(
      {
        unset: unsetText ?? "No limit set",
        amount: (used, limit) => `${used} of ${limit}`,
        used: (used, limit) => `${used} used of ${limit}`,
        usedUnset: (used, unset) => `${used} used, ${unset.toLowerCase()}`,
        planned: (planned) => `${planned} planned`,
        over: (over) => `${over} over`,
      },
      labels,
    ),
  );

  const uid = $props.id();
  const used = $derived(Math.max(0, value));
  const total = $derived(Math.max(used, planned ?? 0));
  const hasPlan = $derived(planned !== undefined && planned > used);
  const over = $derived(limit === undefined ? 0 : total - limit);

  const amount = $derived(
    limit === undefined
      ? used > 0
        ? `${format(used)} · ${words.unset}`
        : words.unset
      : words.amount(format(used), format(limit)),
  );
  const spoken = $derived(
    [
      limit === undefined
        ? words.usedUnset(format(used), words.unset)
        : words.used(format(used), format(limit)),
      hasPlan ? words.planned(format(total)) : "",
      over > 0 ? words.over(format(over)) : "",
    ]
      .filter(Boolean)
      .join(", "),
  );
</script>

<div
  class="mica-capacity-meter {size} {className}"
  class:over={over > 0}
  style:--meter={colorValue(color)}
>
  <div class="head">
    <span
      class="label"
      id="{uid}-label"
      class:mica-visually-hidden={size === "sm"}
    >
      {label}
    </span>
    <span class="numbers" aria-hidden="true">
      <span class="amount">{amount}</span>
      {#if hasPlan && size === "md"}
        <span class="planned">{words.planned(format(total))}</span>
      {/if}
      {#if over > 0}<span class="excess">{words.over(format(over))}</span>{/if}
    </span>
  </div>
  <div
    class="bar"
    role={limit === undefined ? "img" : "meter"}
    aria-labelledby={limit === undefined ? undefined : `${uid}-label`}
    aria-label={limit === undefined ? `${label}: ${spoken}` : undefined}
    aria-valuemin={limit === undefined ? undefined : 0}
    aria-valuemax={limit === undefined ? undefined : Math.max(limit, total)}
    aria-valuenow={limit === undefined ? undefined : used}
    aria-valuetext={limit === undefined ? undefined : spoken}
  >
    <MeterTrack
      value={used}
      {planned}
      {limit}
      unset={limit === undefined}
      height={size === "sm" ? 4 : 8}
    />
  </div>
</div>

<style>
  .mica-capacity-meter {
    display: flex;
    flex-direction: column;
    gap: var(--mica-space-2);
    min-width: 0;
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px var(--mica-space-3);
    min-width: 0;
  }
  .label {
    min-width: 0;
    overflow: hidden;
    color: var(--mica-text);
    font: var(--mica-type-label);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .numbers {
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    gap: 0 var(--mica-space-2);
    color: var(--mica-text-2);
    font: var(--mica-type-small);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .planned {
    color: var(--mica-text-3);
  }
  .excess {
    color: var(--mica-danger-text);
    font-weight: var(--mica-weight-medium);
  }
  .sm {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-1) var(--mica-space-3);
  }
  .sm .bar {
    flex: 1 1 5rem;
    order: -1;
  }
  .sm .head {
    flex: 0 1 auto;
  }
  .sm .numbers {
    font-size: var(--mica-font-size-xs);
  }
</style>
