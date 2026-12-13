<script lang="ts">
  import "../utils/visually-hidden.css";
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
    /** How an amount is written. Default as is; `formatDuration` for minutes. */
    format?: (amount: number) => string;
    /** Words for no limit. */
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
    format = (amount) => String(amount),
    unsetText = "No limit set",
    class: className = "",
  }: Props = $props();

  const uid = $props.id();
  const used = $derived(Math.max(0, value));
  const total = $derived(Math.max(used, planned ?? 0));
  const hasPlan = $derived(planned !== undefined && planned > used);
  const over = $derived(limit === undefined ? 0 : total - limit);

  const amount = $derived(
    limit === undefined
      ? used > 0
        ? `${format(used)} · ${unsetText}`
        : unsetText
      : `${format(used)} of ${format(limit)}`,
  );
  const spoken = $derived(
    [
      limit === undefined
        ? `${format(used)} used, ${unsetText.toLowerCase()}`
        : `${format(used)} used of ${format(limit)}`,
      hasPlan ? `${format(total)} planned` : "",
      over > 0 ? `${format(over)} over` : "",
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
        <span class="planned">{format(total)} planned</span>
      {/if}
      {#if over > 0}<span class="excess">{format(over)} over</span>{/if}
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
