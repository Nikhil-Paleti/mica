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
  import "../utils/touch-target.css";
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
  class={["mica-drag-handle mica-touch-target", className]}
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
  <svg viewBox="0 -960 960 960" aria-hidden="true">
    <path
      d="M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-560q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 33-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-56.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T680-720q0 33-23.5 56.5T600-640Z"
    />
  </svg>
  {#if keyboard}
    <span id="{uid}-help" class="mica-visually-hidden">{words.help}</span>
  {/if}
</button>

<style>
  @layer mica {
    /* Material's drag_indicator, 24px, on-surface-variant, with a round
       state layer. */
    .mica-drag-handle {
      position: relative;
      display: inline-grid;
      flex: none;
      place-items: center;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: none;
      color: var(--mica-on-surface-variant);
      cursor: grab;
      touch-action: none;
    }
    .mica-drag-handle:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
    }
    .mica-drag-handle:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-dragged),
        transparent
      );
      cursor: grabbing;
    }
    .mica-drag-handle:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }
    /* Picked up from the keyboard. */
    .grabbed {
      background: var(--mica-secondary-container);
      color: var(--mica-on-secondary-container);
    }
    svg {
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      fill: currentColor;
    }
    .reveal {
      opacity: 0;
      transition: opacity var(--mica-duration-short2)
        var(--mica-easing-standard);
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
