<!--
  The bar shared by CapacityMeter and EstimateBar: an amount used, an
  optional amount planned on top, and a limit. Anything past the limit is
  drawn in the danger color, with a tick where the limit is. Drawing only:
  the component around it names it for screen readers.
-->
<script lang="ts">
  interface Props {
    /** Amount used so far. */
    value: number;
    /** Total expected, used included. The part past `value` is drawn light. */
    planned?: number;
    /** The cap. Leave it out for a track with no limit set. */
    limit?: number;
    /** Height in px. */
    height?: number;
  }

  let { value, planned, limit, height = 6 }: Props = $props();

  const used = $derived(Math.max(0, value));
  const total = $derived(Math.max(used, planned ?? 0));
  const cap = $derived(limit === undefined ? undefined : Math.max(0, limit));
  const scale = $derived(Math.max(total, cap ?? 0));
  const at = (n: number) => (scale > 0 ? (n / scale) * 100 : 0);

  interface Part {
    from: number;
    to: number;
    kind: "used" | "plan" | "used-over" | "plan-over";
  }
  const parts = $derived.by(() => {
    // No limit, no scale: the outline alone says it isn't set.
    if (cap === undefined) return [];
    const line = cap;
    const out: Part[] = [
      { from: 0, to: Math.min(used, line), kind: "used" },
      { from: line, to: used, kind: "used-over" },
      { from: used, to: Math.min(total, line), kind: "plan" },
      { from: Math.max(used, line), to: total, kind: "plan-over" },
    ];
    return out.filter((part) => part.to > part.from);
  });
  const over = $derived(cap !== undefined && total > cap);
</script>

<span
  class="mica-meter-track"
  class:unset={cap === undefined}
  style:--height="{height}px"
  aria-hidden="true"
>
  {#each parts as part (part.kind)}
    <i
      class={part.kind}
      style:left="{at(part.from)}%"
      style:width="{at(part.to) - at(part.from)}%"
    ></i>
  {/each}
  {#if over && cap !== undefined}
    <b class="limit" style:left="{at(cap)}%"></b>
  {/if}
</span>

<style>
  .mica-meter-track {
    position: relative;
    display: block;
    width: 100%;
    height: var(--height);
    border-radius: var(--mica-radius-full);
    background: color-mix(in srgb, var(--mica-text) 10%, transparent);
    box-shadow: var(--mica-shadow-mini-inset);
  }
  .unset {
    background: transparent;
    box-shadow: none;
    outline: var(--mica-line-width) dashed var(--mica-line-strong);
    outline-offset: -1px;
  }
  i {
    position: absolute;
    top: 0;
    bottom: 0;
  }
  i:first-child {
    border-radius: var(--mica-radius-full) 0 0 var(--mica-radius-full);
  }
  i:last-of-type {
    border-top-right-radius: var(--mica-radius-full);
    border-bottom-right-radius: var(--mica-radius-full);
  }
  .used {
    background: var(--meter, var(--mica-accent));
  }
  .plan {
    background: color-mix(
      in srgb,
      var(--meter, var(--mica-accent)) 35%,
      var(--mica-surface)
    );
  }
  .used-over {
    background: var(--mica-danger-solid);
  }
  .plan-over {
    background: color-mix(
      in srgb,
      var(--mica-danger-solid) 35%,
      var(--mica-surface)
    );
  }
  .limit {
    position: absolute;
    top: -3px;
    bottom: -3px;
    width: 2px;
    margin-left: -1px;
    border-radius: 1px;
    background: var(--mica-text);
  }
</style>
