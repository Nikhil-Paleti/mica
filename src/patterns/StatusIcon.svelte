<script lang="ts" module>
  /**
   * Where a tracked item (a task, an issue, a request) is in its workflow.
   * The same seven states in every app, so they look the same everywhere.
   * `waiting` is an item set aside until a date or an answer.
   */
  export type ItemStatus =
    | "backlog"
    | "todo"
    | "in_progress"
    | "waiting"
    | "in_review"
    | "done"
    | "canceled";

  export const statusNames: Record<ItemStatus, string> = {
    backlog: "Backlog",
    todo: "Todo",
    in_progress: "In progress",
    waiting: "Waiting",
    in_review: "In review",
    done: "Done",
    canceled: "Canceled",
  };
</script>

<!--
  The status of a tracked item as a small icon: a ring for backlog and
  todo, a filling pie in progress, clock hands while waiting, a full disc in review, a check when
  done and a cross when canceled.
  Use it wherever an item's status shows (rows, cards, menus), with
  label="" when the status name is written beside it.
-->
<script lang="ts">
  import type { ClassValue, SVGAttributes } from "svelte/elements";
  import { withLabels } from "../utils/locale";
  import type { ItemPriority } from "./PriorityIcon.svelte";

  type Props = Omit<SVGAttributes<SVGSVGElement>, "class" | "children"> & {
    status: ItemStatus;
    /** How far along an in-progress item is, 0 to 1. Default a half. */
    progress?: number;
    /** Name read by screen readers. Defaults to the status name; pass "" when the name is written next to it. */
    label?: string;
    /**
     * The status names, for another language; each one left out stays
     * English (`statusNames`): `{ done: "Erledigt" }`.
     */
    labels?: Partial<Record<ItemStatus, string>>;
    /**
     * Tints the ring by the item's priority: urgent red, high orange,
     * medium as dark as text, low mid gray, none light gray. The fill keeps its
     * status color, and done and canceled keep their own colors. Leave it
     * out for the status colors.
     */
    priority?: ItemPriority;
    /** Diameter in px. Default 20, the glyph of a 24px Material icon, for 24px icon slots in rows, menus and cards. */
    size?: number;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: SVGSVGElement | null;
  };

  let {
    status,
    progress = 0.5,
    label,
    labels,
    priority,
    size = 20,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const name = $derived(label ?? withLabels(statusNames, labels)[status]);
  const tint = $derived(
    priority === undefined || status === "done" || status === "canceled"
      ? undefined
      : `p${priority}`,
  );
  const share = $derived(Math.max(0, Math.min(progress, 1)));
  // A pie slice from 12 o'clock, inside a 14-unit box.
  const slice = $derived.by(() => {
    if (share >= 1) return "M7 3a4 4 0 1 1 0 8a4 4 0 1 1 0-8z";
    const angle = share * 2 * Math.PI;
    const x = 7 + 4 * Math.sin(angle);
    const y = 7 - 4 * Math.cos(angle);
    return `M7 7V3A4 4 0 ${share > 0.5 ? 1 : 0} 1 ${x.toFixed(3)} ${y.toFixed(3)}z`;
  });
</script>

<svg
  {...rest}
  bind:this={ref}
  class={["mica-status-icon", status, tint, className]}
  width={size}
  height={size}
  viewBox="0 0 14 14"
  role={name ? "img" : undefined}
  aria-label={name || undefined}
  aria-hidden={name ? undefined : "true"}
>
  {#if status === "done" || status === "canceled"}
    <circle cx="7" cy="7" r="6.25" class="mica-status-icon-solid" />
    {#if status === "done"}
      <path d="m4.3 7.2 1.9 1.9 3.6-3.9" class="mica-status-icon-mark" />
    {:else}
      <path d="m5 5 4 4m0-4-4 4" class="mica-status-icon-mark" />
    {/if}
  {:else}
    <circle cx="7" cy="7" r="5.75" class="mica-status-icon-ring" />
    {#if status === "in_progress" || status === "in_review"}
      <path
        d={status === "in_review" ? "M7 3a4 4 0 1 1 0 8a4 4 0 1 1 0-8z" : slice}
        class="mica-status-icon-fill"
      />
    {:else if status === "waiting"}
      <path d="M7 4.4V7l1.9 1.2" class="mica-status-icon-hands" />
    {/if}
  {/if}
</svg>

<style>
  @layer mica {
    /* tone: the status color. ring: the ring's, which a priority sets
       alone, so an in-progress or in-review fill keeps its status. */
    .mica-status-icon {
      flex: none;
      --tone: var(--mica-on-surface-variant);
      --ring: var(--tone);
    }
    .in_progress {
      --tone: var(--mica-warn);
    }
    .in_review {
      --tone: var(--mica-info);
    }
    .done {
      --tone: var(--mica-ok-solid);
      --tone-on: var(--mica-on-ok);
    }
    .canceled {
      --tone: var(--mica-outline);
    }
    .p1 {
      --ring: var(--mica-priority-urgent);
    }
    .p2 {
      --ring: var(--mica-priority-high);
    }
    .p3 {
      --ring: var(--mica-priority-medium);
    }
    .p4 {
      --ring: var(--mica-priority-low);
    }
    .p0 {
      --ring: var(--mica-priority-none);
    }
    .mica-status-icon-ring {
      fill: none;
      stroke: var(--ring);
      stroke-width: 1.5;
    }
    .backlog .mica-status-icon-ring {
      stroke-dasharray: 2.4 1.6;
    }
    .mica-status-icon-fill {
      fill: var(--tone);
    }
    .mica-status-icon-hands {
      fill: none;
      stroke: var(--tone);
      stroke-width: 1.5;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .in_review .mica-status-icon-fill {
      fill: none;
      stroke: var(--tone);
      stroke-width: 1.6;
      stroke-dasharray: 3.1 1;
    }
    .mica-status-icon-solid {
      fill: var(--tone);
    }
    .mica-status-icon-mark {
      fill: none;
      stroke: var(--tone-on, var(--mica-on-primary));
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  }
</style>
