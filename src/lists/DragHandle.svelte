<script lang="ts" module>
  import type { DragDirection } from "./drag-context";

  export type { DragDirection };

  /** The words a DragHandle says of its own. Pass any of them in `labels`. */
  export interface DragHandleLabels {
    /** How to move the item from the keyboard, read with the handle. */
    help: string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { keyboardDrag } from "./drag-context";
  import { withLabels } from "../utils/locale";

  type Props = Omit<HTMLButtonAttributes, "children"> & {
    /** What dragging does, for screen readers. */
    label?: string;
    /**
     * Only show on hover or focus of the nearest `.mica-reveal-scope` ancestor
     * (a row, a card), the same scope `TimerToggle` uses. Always shown on touch
     * screens.
     */
    reveal?: boolean;
    /**
     * Keyboard dragging: Space picks the item up (this is called), the arrow
     * keys move it (`onstep`), Space or Enter puts it down (`onrelease`) and
     * Escape puts it back where it was (`onrevert`). Inside a Board card or a
     * row in a ListDrag this is all wired for you; use these for a list of
     * your own.
     */
    ongrab?: () => void;
    /** An arrow key while picked up: move the item one place that way. */
    onstep?: (direction: DragDirection) => void;
    /** Space or Enter while picked up: the item stays where it is now. */
    onrelease?: () => void;
    /** Escape while picked up: put the item back where it was picked up. */
    onrevert?: () => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `help`: "Space picks up. Arrow keys move. Space or Enter drops. Escape
     * cancels."
     */
    labels?: Partial<DragHandleLabels>;
    /** The button element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLButtonElement | null;
  };

  let {
    label = "Drag to reorder",
    reveal = false,
    ongrab,
    onstep,
    onrelease,
    onrevert,
    labels,
    class: className,
    ref = $bindable(null),
    onkeydown,
    onblur,
    "aria-describedby": describedby,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<DragHandleLabels>(
      {
        help: "Space picks up. Arrow keys move. Space or Enter drops. Escape cancels.",
      },
      labels,
    ),
  );

  const uid = $props.id();
  const board = keyboardDrag();
  /** The Board card or ListDrag row this handle sits in, by id. */
  let card: string | undefined = $state();
  $effect(() => {
    const item = ref?.closest<HTMLElement>("[data-card], [data-drag-id]");
    card = item?.dataset.card ?? item?.dataset.dragId;
  });

  /** Picked up when there's no Board to keep the state. */
  let held = $state(false);
  const inBoard = $derived(!!board && card !== undefined);
  const keyboard = $derived(
    inBoard || !!(ongrab || onstep || onrelease || onrevert),
  );
  const grabbed = $derived(inBoard ? board!.grabbed === card : held);

  const directions: Record<string, DragDirection> = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };

  function grab() {
    if (inBoard) board!.grab(card!);
    else held = true;
    ongrab?.();
  }

  function step(direction: DragDirection) {
    if (inBoard) board!.step(card!, direction);
    onstep?.(direction);
  }

  function release() {
    if (inBoard) board!.release(card!);
    else held = false;
    onrelease?.();
  }

  function revert() {
    if (inBoard) board!.revert(card!);
    else held = false;
    onrevert?.();
  }

  function key(event: KeyboardEvent & { currentTarget: HTMLButtonElement }) {
    onkeydown?.(event);
    if (!keyboard || event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const direction = directions[event.key];
    if (!grabbed) {
      if (event.key !== " ") return;
      event.preventDefault();
      event.stopPropagation();
      grab();
      return;
    }
    // Picked up: these keys move the item, not the page or app shortcuts.
    if (direction) step(direction);
    else if (event.key === " " || event.key === "Enter") release();
    else if (event.key === "Escape") revert();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  function blur(event: FocusEvent & { currentTarget: HTMLButtonElement }) {
    onblur?.(event);
    // Without a Board, leaving the handle puts the item down where it is.
    if (!inBoard && held) release();
  }
</script>

<button
  type="button"
  {...rest}
  bind:this={ref}
  class={["mica-drag-handle", className]}
  class:reveal
  class:grabbed
  data-drag-handle=""
  aria-label={label}
  aria-pressed={keyboard ? grabbed : undefined}
  aria-describedby={keyboard
    ? `${uid}-help ${describedby ?? ""}`.trim()
    : describedby}
  title={label}
  onkeydown={key}
  onblur={blur}
>
  <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true">
    {#each [2.5, 7, 11.5] as y (y)}
      <circle cx="3" cy={y} r="1.2" />
      <circle cx="7" cy={y} r="1.2" />
    {/each}
  </svg>
  {#if keyboard}
    <span id="{uid}-help" class="mica-visually-hidden">{words.help}</span>
  {/if}
</button>

<style>
  @layer mica {
    .mica-drag-handle {
      position: relative;
      display: inline-grid;
      flex: none;
      place-items: center;
      width: 16px;
      height: 22px;
      padding: 0;
      border: 0;
      border-radius: var(--mica-radius-xs);
      background: none;
      color: var(--mica-text-3);
      cursor: grab;
      touch-action: none;
    }
    .mica-drag-handle:hover {
      background: var(--mica-hover);
      color: var(--mica-text-2);
    }
    .mica-drag-handle:active {
      cursor: grabbing;
    }
    .mica-drag-handle:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    /* Picked up from the keyboard. */
    .grabbed {
      background: var(--mica-accent-soft);
      color: var(--mica-accent-text);
    }
    svg {
      fill: currentColor;
    }
    .reveal {
      opacity: 0;
      transition: opacity var(--mica-duration-fast) var(--mica-ease);
    }
    :global(.mica-reveal-scope:hover) .reveal,
    :global(.mica-reveal-scope:focus-within) .reveal,
    .reveal:focus-visible,
    .reveal.grabbed {
      opacity: 1;
    }
    /* Touch screens can't hover, so the handle always shows there. */
    @media (hover: none) {
      .reveal {
        opacity: 1;
      }
    }
  }
</style>
