<script lang="ts" module>
  /** How urgent a tracked item is: 0 none, 1 urgent, 2 high, 3 medium, 4 low. */
  export type ItemPriority = 0 | 1 | 2 | 3 | 4;

  export const priorityNames: Record<ItemPriority, string> = {
    0: "No priority",
    1: "Urgent",
    2: "High",
    3: "Medium",
    4: "Low",
  };
</script>

<!--
  The priority of a tracked item as three bars filled to its level, with
  urgent as a red square with an exclamation mark and none as dashes.
  Use it wherever an item's priority shows, with label="" when the name is
  written beside it.
-->
<script lang="ts">
  import type { ClassValue, SVGAttributes } from "svelte/elements";
  import { withLabels } from "../utils/locale";

  type Props = Omit<SVGAttributes<SVGSVGElement>, "class" | "children"> & {
    priority: ItemPriority;
    /** Name read by screen readers. Defaults to the priority name; pass "" when it's written next to it. */
    label?: string;
    /**
     * The priority names, for another language; each one left out stays
     * English (`priorityNames`): `{ 1: "Dringend" }`.
     */
    labels?: Partial<Record<ItemPriority, string>>;
    /** Size in px. Default 20, the glyph of a 24px Material icon, for 24px icon slots in rows, menus and cards. */
    size?: number;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: SVGSVGElement | null;
  };

  let {
    priority,
    label,
    labels,
    size = 20,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const name = $derived(label ?? withLabels(priorityNames, labels)[priority]);
  const filled = $derived(
    ({ 0: 0, 1: 3, 2: 3, 3: 2, 4: 1 } as const)[priority],
  );
</script>

<svg
  {...rest}
  bind:this={ref}
  class={["mica-priority-icon", className]}
  class:urgent={priority === 1}
  class:high={priority === 2}
  class:none={priority === 0}
  width={size}
  height={size}
  viewBox="0 0 14 14"
  role={name ? "img" : undefined}
  aria-label={name || undefined}
  aria-hidden={name ? undefined : "true"}
>
  {#if priority === 1}
    <rect
      x="1"
      y="1"
      width="12"
      height="12"
      rx="3"
      class="mica-priority-icon-box"
    />
    <path d="M7 4v3.6" class="mica-priority-icon-bang" />
    <circle cx="7" cy="9.9" r="0.95" class="mica-priority-icon-dot" />
  {:else if priority === 0}
    {#each [1.5, 5.5, 9.5] as x (x)}
      <rect
        {x}
        y="6.25"
        width="3"
        height="1.5"
        rx="0.75"
        class="mica-priority-icon-bar"
      />
    {/each}
  {:else}
    {#each [{ x: 1.5, h: 5 }, { x: 5.5, h: 8 }, { x: 9.5, h: 11 }] as bar, index (bar.x)}
      <rect
        x={bar.x}
        y={12.5 - bar.h}
        width="3"
        height={bar.h}
        rx="1"
        class="mica-priority-icon-bar"
        class:on={index < filled}
      />
    {/each}
  {/if}
</svg>

<style>
  @layer mica {
    .mica-priority-icon {
      flex: none;
    }
    .mica-priority-icon-bar {
      fill: var(--mica-surface-container-highest);
    }
    .mica-priority-icon-bar.on {
      fill: var(--mica-on-surface-variant);
    }
    .high .mica-priority-icon-bar.on {
      fill: var(--mica-warn);
    }
    .none .mica-priority-icon-bar {
      fill: var(--mica-outline);
    }
    .mica-priority-icon-box {
      fill: var(--mica-error);
    }
    .mica-priority-icon-bang {
      stroke: var(--mica-on-error);
      stroke-width: 1.8;
      stroke-linecap: round;
    }
    .mica-priority-icon-dot {
      fill: var(--mica-on-error);
    }
  }
</style>
