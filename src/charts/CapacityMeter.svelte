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
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { formatNumber, withLabels } from "../utils/locale";
  import { colorValue } from "../foundations/color";
  import MeterTrack from "./MeterTrack.svelte";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "color"
  > & {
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
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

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
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const format = $derived(
    ownFormat ?? ((amount: number) => formatNumber(amount, locale)),
  );
  const words = $derived(
    withLabels<CapacityMeterLabels>(
      {
        unset: "No limit set",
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
  {...rest}
  bind:this={ref}
  class={["mica-capacity-meter", size, className]}
  class:over={over > 0}
  style:--meter={colorValue(color)}
>
  <div class="mica-capacity-meter-head">
    <span
      class="mica-capacity-meter-label"
      id="{uid}-label"
      class:mica-visually-hidden={size === "sm"}
    >
      {label}
    </span>
    <span class="mica-capacity-meter-numbers" aria-hidden="true">
      <span class="mica-capacity-meter-amount">{amount}</span>
      {#if hasPlan && size === "md"}
        <span class="mica-capacity-meter-planned">
          {words.planned(format(total))}
        </span>
      {/if}
      {#if over > 0}<span class="mica-capacity-meter-excess">
          {words.over(format(over))}
        </span>{/if}
    </span>
  </div>
  <div
    class="mica-capacity-meter-bar"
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
  @layer mica {
    .mica-capacity-meter {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-2);
      min-width: 0;
    }
    .mica-capacity-meter-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 2px var(--mica-space-3);
      min-width: 0;
    }
    .mica-capacity-meter-label {
      min-width: 0;
      overflow: hidden;
      color: var(--mica-on-surface);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-capacity-meter-numbers {
      display: flex;
      flex: 0 1 auto;
      flex-wrap: wrap;
      gap: 0 var(--mica-space-2);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    /* A dot between amounts, at the end of the line when they wrap. */
    .mica-capacity-meter-numbers > :not(:last-child)::after {
      content: "·";
      margin-left: var(--mica-space-2);
      color: var(--mica-on-surface-variant);
      font-weight: var(--mica-weight-regular);
    }
    .mica-capacity-meter-planned {
      color: var(--mica-on-surface-variant);
    }
    .mica-capacity-meter-excess {
      color: var(--mica-error);
      font-weight: var(--mica-weight-medium);
    }
    .sm {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--mica-space-1) var(--mica-space-3);
    }
    .sm .mica-capacity-meter-bar {
      flex: 1 1 5rem;
      order: -1;
    }
    .sm .mica-capacity-meter-head {
      flex: 0 1 auto;
    }
    .sm .mica-capacity-meter-numbers {
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
  }
</style>
