<!--
  Internal: the one meter under ProgressBar (and so ProgressCount),
  BarList, CapacityMeter and EstimateBar. Drawing only: the component around
  it names it for screen readers. SlotMeter stays discrete and draws its own.

  The prop names every meter settles on:
  - `value`: the amount done or used, drawn solid.
  - `planned`: the total expected, `value` included; the part past `value`
    is drawn light.
  - `max`: the full length of the bar. Amounts past it are cut off.
  - `limit`: a threshold that an amount may pass (a budget, an estimate, a
    cap). The part past it takes the danger color and a tick marks it. Use
    `max` when the end of the bar is the end; use `limit` when going over is
    possible and worth showing.
-->
<script lang="ts">
  interface Props {
    /** Amount done or used, drawn solid. */
    value: number;
    /** Total expected, `value` included. The part past `value` is drawn light. */
    planned?: number;
    /** The full length of the bar. Default the larger of the total and the limit. */
    max?: number;
    /** A threshold an amount may pass: the part past it takes the danger color. */
    limit?: number;
    /** When the limit's tick shows: only once something is past it (default), or always. */
    tick?: "over" | "always";
    /** Nothing to measure against yet: an empty dashed outline. */
    unset?: boolean;
    /** Height in px. */
    height?: number;
  }

  let {
    value,
    planned,
    max,
    limit,
    tick = "over",
    unset = false,
    height = 6,
  }: Props = $props();

  const used = $derived(Math.max(0, value));
  const total = $derived(Math.max(used, planned ?? 0));
  const cap = $derived(limit === undefined ? undefined : Math.max(0, limit));
  const scale = $derived(Math.max(0, max ?? Math.max(total, cap ?? 0)));
  const clamp = (n: number) => Math.min(Math.max(n, 0), scale);
  const at = (n: number) => (scale > 0 ? (clamp(n) / scale) * 100 : 0);

  interface Part {
    from: number;
    to: number;
    kind: "used" | "plan" | "used-over" | "plan-over";
  }
  const parts = $derived.by(() => {
    if (unset) return [];
    const line = cap ?? Infinity;
    const out: Part[] = [
      { from: 0, to: Math.min(used, line), kind: "used" },
      { from: line, to: used, kind: "used-over" },
      { from: used, to: Math.min(total, line), kind: "plan" },
      { from: Math.max(used, line), to: total, kind: "plan-over" },
    ];
    return out.filter((part) => at(part.to) > at(part.from));
  });
  const over = $derived(cap !== undefined && total > cap);
  const showTick = $derived(
    !unset && cap !== undefined && (tick === "always" || over),
  );
</script>

<span
  class="mica-meter-track"
  class:unset
  style:--height="{height}px"
  aria-hidden="true"
>
  {#each parts as part (part.kind)}
    <i
      class="mica-meter-track-{part.kind}"
      style:left="{at(part.from)}%"
      style:width="{at(part.to) - at(part.from)}%"
    ></i>
  {/each}
  {#if showTick && cap !== undefined}
    <b class="mica-meter-track-limit" style:left="{at(cap)}%"></b>
  {/if}
</span>

<style>
  @layer mica {
    .mica-meter-track {
      position: relative;
      display: block;
      width: 100%;
      height: var(--height);
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface-container-highest);
    }
    .unset {
      background: transparent;
      outline: var(--mica-line-width) dashed var(--mica-outline);
      outline-offset: -1px;
    }
    i {
      position: absolute;
      top: 0;
      bottom: 0;
      transition:
        left var(--mica-duration-medium1) var(--mica-easing-standard),
        width var(--mica-duration-medium1) var(--mica-easing-standard);
    }
    i:first-child {
      border-radius: var(--mica-shape-full) 0 0 var(--mica-shape-full);
    }
    i:last-of-type {
      border-top-right-radius: var(--mica-shape-full);
      border-bottom-right-radius: var(--mica-shape-full);
    }
    .mica-meter-track-used {
      background: var(--meter, var(--mica-primary));
    }
    .mica-meter-track-plan {
      background: color-mix(
        in srgb,
        var(--meter, var(--mica-primary)) 35%,
        var(--mica-surface)
      );
    }
    .mica-meter-track-used-over {
      background: var(--mica-danger-solid);
    }
    .mica-meter-track-plan-over {
      background: color-mix(
        in srgb,
        var(--mica-danger-solid) 35%,
        var(--mica-surface)
      );
    }
    .mica-meter-track-limit {
      position: absolute;
      top: -3px;
      bottom: -3px;
      width: 2px;
      margin-left: -1px;
      border-radius: 1px;
      background: var(--mica-on-surface);
    }
  }
</style>
