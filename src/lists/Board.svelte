<script lang="ts" module>
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  export interface BoardColumn<T> {
    /** Stable key, passed back in `onmove`. */
    key: string;
    title: string;
    items: T[];
  }

  /** What `cardAttributes` can put on a card; the rest is the Board's. */
  export type BoardCardAttributes = Omit<
    HTMLAttributes<HTMLDivElement>,
    "children" | "role" | "tabindex" | "onclick" | "onkeydown"
  >;

  export interface CardState {
    selected: boolean;
    dragging: boolean;
  }

  /** The words a Board shows and says of its own. Pass any of them in `labels`. */
  export interface BoardLabels {
    /** Text in the drop gap, given the column's title. */
    drop: (column: string) => string;
    /** Said after a card moves, given its column and place (1 is the top). */
    moved: (column: string, position: number) => string;
    /** How to use a card from the keyboard, read with each card. */
    help: string;
    /** Said when a DragHandle picks a card up from the keyboard, given its column and place. */
    grabbed: (column: string, position: number) => string;
    /** Said when the card is put down, given its column and place. */
    dropped: (column: string, position: number) => string;
    /** Said when Escape puts the card back, given its column and place. */
    reverted: (column: string, position: number) => string;
  }
</script>

<script lang="ts" generics="T">
  import "../utils/visually-hidden.css";
  import type { Snippet } from "svelte";
  import Sortable from "sortablejs";
  import { formatNumber, withLabels } from "../utils/locale";
  import { motionDuration } from "../utils/motion.svelte";
  import {
    afterDrop,
    halves,
    provideKeyboardDrag,
    type DragDirection,
  } from "./drag-context";

  /** Other attributes go on the board element; `id` is taken, by the item ids. */
  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "id"
  > & {
    columns: BoardColumn<T>[];
    /** A stable id for an item. */
    id: (item: T) => string;
    /** The card's content. mica draws the card itself. */
    card: Snippet<[T, CardState]>;
    /**
     * Attributes for a card's element, which mica draws: a `class`, an `id`,
     * `data-*` to find it by, or handlers of your own.
     */
    cardAttributes?: (item: T) => BoardCardAttributes;
    /** Called when a card is dropped or moved with Shift and the arrows: the item, its new column and its place there (0 is the top, counting the other cards). */
    onmove?: (item: T, to: string, index: number) => void;
    /** A click, tap or Enter on a card. Presses on controls inside the card don't open it. */
    onopen?: (item: T) => void;
    /** The card that is open or picked, by id. */
    selected?: string;
    /** Before the column title, e.g. a status icon. */
    columnIcon?: Snippet<[BoardColumn<T>]>;
    /** Right of the column count, e.g. a ghost "+" that creates a card in this column. */
    columnAction?: Snippet<[BoardColumn<T>]>;
    /** Shown in a column with no cards, e.g. a "New task" button. */
    empty?: Snippet<[BoardColumn<T>]>;
    /**
     * Its own words, for another language; each one left out stays English.
     * `drop`: (column) => "Move to Done"; `moved`: (column, position) =>
     * "Moved to Done, position 2"; `help`: "Enter opens. Arrow keys move
     * between cards. Shift and an arrow key moves the card."; `grabbed`,
     * `dropped`, `reverted`: (column, position) => "Picked up in Done,
     * position 2", "Dropped in …", "Put back in …" for a DragHandle moved
     * from the keyboard.
     */
    labels?: Partial<BoardLabels>;
    /** Language the column counts are written in ("de"). */
    locale?: string;
    /** Name of the board. */
    label?: string;
    class?: ClassValue;
    /** The board element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    columns,
    id,
    card,
    cardAttributes,
    onmove,
    onopen,
    selected,
    columnIcon,
    columnAction,
    empty,
    labels,
    locale,
    label = "Board",
    class: className,
    ref = $bindable(null),
    onfocusout,
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<BoardLabels>(
      {
        drop: (column) => `Move to ${column}`,
        moved: (column, position) => `Moved to ${column}, position ${position}`,
        help: "Enter opens. Arrow keys move between cards. Shift and an arrow key moves the card.",
        grabbed: (column, position) =>
          `Picked up in ${column}, position ${position}`,
        dropped: (column, position) =>
          `Dropped in ${column}, position ${position}`,
        reverted: (column, position) =>
          `Put back in ${column}, position ${position}`,
      },
      labels,
    ),
  );

  const uid = $props.id();

  /** The card being dragged, by id, and the column it is over. */
  let dragging: string | null = $state(null);
  let over: string | null = $state(null);
  /** True between the end of a real drag and the click that follows it. */
  let dragged = false;
  let said = $state("");

  function find(itemId: string): { col: number; row: number } | null {
    for (let col = 0; col < columns.length; col++) {
      const row = columns[col]!.items.findIndex((item) => id(item) === itemId);
      if (row >= 0) return { col, row };
    }
    return null;
  }

  function focusCard(itemId: string) {
    requestAnimationFrame(() =>
      ref
        ?.querySelector<HTMLElement>(`[data-card="${CSS.escape(itemId)}"]`)
        ?.focus(),
    );
  }

  const controls =
    "button, a[href], input, select, textarea, label, summary, [contenteditable], [data-no-drag]";

  /** A press on the card that didn't drag opens it: mouse, pen, touch or a click from assistive tech. */
  function click(event: MouseEvent, itemId: string) {
    if (dragged) return;
    const card = event.currentTarget as HTMLElement;
    const hit = (event.target as Element).closest(
      `${controls}, [data-drag-handle]`,
    );
    if (hit && hit !== card && card.contains(hit)) return;
    const at = find(itemId);
    if (at) onopen?.(columns[at.col]!.items[at.row]!);
  }

  /**
   * Attachment: Sortable drags the cards of one column, and between columns.
   * It moves the card's element while dragging; on drop the element goes
   * back and the app moves the item through `onmove`, so Svelte stays the
   * owner of the list.
   */
  function sortable(key: string) {
    return (list: HTMLElement) => {
      let home: { parent: Node; next: Node | null } | null = null;
      let cancelled = false;

      function escape(event: KeyboardEvent) {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        cancelled = true;
        // Sortable has no cancel: end the drag as a release would.
        for (const type of ["pointerup", "mouseup", "touchend"])
          list.ownerDocument.dispatchEvent(new Event(type, { bubbles: true }));
      }

      const instance = Sortable.create(list, {
        group: uid,
        draggable: "li.mica-board-slot",
        // Controls inside a card keep their presses; a DragHandle drags.
        filter: (event) => {
          const target = event.target as Element;
          return (
            !target.closest("[data-drag-handle]") && !!target.closest(controls)
          );
        },
        preventOnFilter: false,
        // On touch, a hold starts a drag, so a swipe still scrolls the
        // board and a tap still opens the card.
        delay: 180,
        delayOnTouchOnly: true,
        touchStartThreshold: 6,
        forceFallback: true,
        fallbackOnBody: true,
        fallbackTolerance: 4,
        invertedSwapThreshold: halves,
        animation: motionDuration(160),
        easing: "cubic-bezier(0.2, 0, 0, 1)",
        ghostClass: "ghost",
        chosenClass: "chosen",
        fallbackClass: "flying",
        onStart(event) {
          home = {
            parent: event.item.parentNode!,
            next: event.item.nextSibling,
          };
          cancelled = false;
          dragging = event.item.dataset.id ?? null;
          over = key;
          event.item.dataset.drop = dropTexts[key] ?? "";
          window.addEventListener("keydown", escape, true);
        },
        onChange(event) {
          const to = (event.to as HTMLElement).dataset.column ?? null;
          over = to;
          if (to) event.item.dataset.drop = dropTexts[to] ?? "";
        },
        onEnd(event) {
          window.removeEventListener("keydown", escape, true);
          const itemId = event.item.dataset.id;
          const to = (event.to as HTMLElement).dataset.column;
          const index = event.newDraggableIndex ?? 0;
          const moved =
            event.to !== event.from || index !== event.oldDraggableIndex;
          // Put the element back where Svelte left it.
          if (home) home.parent.insertBefore(event.item, home.next);
          home = null;
          dragging = null;
          over = null;
          // Swallow the click the browser sends after the drop.
          dragged = true;
          afterDrop(() => (dragged = false));
          if (cancelled || !moved || !itemId || !to) return;
          const at = find(itemId);
          if (at) commit(columns[at.col]!.items[at.row]!, to, index);
        },
      });
      return () => {
        window.removeEventListener("keydown", escape, true);
        instance.destroy();
      };
    };
  }

  const dropTexts = $derived(
    Object.fromEntries(
      columns.map((column) => [column.key, words.drop(column.title)]),
    ),
  );

  function commit(item: T, to: string, index: number) {
    const column = columns.find((c) => c.key === to);
    onmove?.(item, to, index);
    if (column) said = words.moved(column.title, index + 1);
  }

  /** Moves a card one column across or one place up or down; false at an edge. */
  function moveBy(itemId: string, dc: number, dr: number): boolean {
    const at = find(itemId);
    if (!at) return false;
    const column = columns[at.col]!;
    const item = column.items[at.row]!;
    if (dc) {
      const to = columns[at.col + dc];
      if (!to) return false;
      commit(item, to.key, Math.min(at.row, to.items.length));
    } else {
      const index = at.row + dr;
      if (index < 0 || index >= column.items.length) return false;
      commit(item, column.key, index);
    }
    return true;
  }

  // Keyboard dragging with a DragHandle in a card: Space picks the card up,
  // the arrows move it (through `onmove`, as Shift and the arrows do), Space
  // or Enter puts it down and Escape moves it back where it started.
  let grabbed: string | null = $state(null);
  let origin: { column: string; row: number } | null = null;

  function where(itemId: string): [string, number] | null {
    const at = find(itemId);
    return at ? [columns[at.col]!.title, at.row + 1] : null;
  }

  function focusHandle(itemId: string) {
    requestAnimationFrame(() =>
      ref
        ?.querySelector<HTMLElement>(
          `[data-card="${CSS.escape(itemId)}"] [data-drag-handle]`,
        )
        ?.focus(),
    );
  }

  const steps: Record<DragDirection, [number, number]> = {
    up: [0, -1],
    down: [0, 1],
    left: [-1, 0],
    right: [1, 0],
  };

  provideKeyboardDrag({
    get grabbed() {
      return grabbed;
    },
    grab(itemId) {
      const at = find(itemId);
      if (!at) return;
      grabbed = itemId;
      origin = { column: columns[at.col]!.key, row: at.row };
      const here = where(itemId);
      if (here) said = words.grabbed(...here);
    },
    step(itemId, direction) {
      if (grabbed !== itemId) return;
      const [dc, dr] = steps[direction];
      if (moveBy(itemId, dc, dr)) focusHandle(itemId);
    },
    release(itemId) {
      if (grabbed !== itemId) return;
      grabbed = null;
      origin = null;
      const here = where(itemId);
      if (here) said = words.dropped(...here);
    },
    revert(itemId) {
      if (grabbed !== itemId) return;
      const from = origin;
      grabbed = null;
      origin = null;
      const at = find(itemId);
      if (!from || !at) return;
      const column = columns.find((c) => c.key === from.column);
      if (!column) return;
      if (columns[at.col]!.key !== from.column || at.row !== from.row) {
        onmove?.(columns[at.col]!.items[at.row]!, from.column, from.row);
        focusHandle(itemId);
      }
      said = words.reverted(column.title, from.row + 1);
    },
  });

  /** Focus leaving the board puts a card picked up from the keyboard down. */
  function onFocusOut(
    event: FocusEvent & { currentTarget: EventTarget & HTMLDivElement },
  ) {
    onfocusout?.(event);
    if (grabbed === null) return;
    const next = event.relatedTarget as Node | null;
    if (next && ref?.contains(next)) return;
    // A card that moved columns is drawn anew and refocused a frame later.
    const itemId = grabbed;
    requestAnimationFrame(() => {
      if (grabbed !== itemId) return;
      if (ref?.contains(document.activeElement)) return;
      grabbed = null;
      origin = null;
    });
  }

  function onKey(event: KeyboardEvent, itemId: string) {
    // Keys pressed in a control inside the card (a field, a checkbox, a
    // menu button) belong to that control.
    if (event.target !== event.currentTarget) return;
    const at = find(itemId);
    if (!at) return;
    const column = columns[at.col]!;
    const item = column.items[at.row]!;
    const arrows: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onopen?.(item);
      return;
    }
    const delta = arrows[event.key];
    if (!delta || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const [dc, dr] = delta;
    if (event.shiftKey) {
      if (moveBy(itemId, dc, dr)) focusCard(itemId);
      return;
    }
    // Move focus.
    let col = at.col + dc;
    let row = at.row + dr;
    if (dc) {
      while (columns[col] && columns[col]!.items.length === 0) col += dc;
      const to = columns[col];
      if (!to) return;
      row = Math.min(at.row, to.items.length - 1);
    }
    const next = columns[col]?.items[row];
    if (next !== undefined) focusCard(id(next));
  }
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-board", className]}
  class:dragging={dragging !== null}
  role="group"
  aria-label={label}
  onfocusout={onFocusOut}
>
  {#each columns as column, c (column.key)}
    <!-- Ids go by place, not key: a key may hold spaces or symbols. -->
    <section
      class="mica-board-column"
      class:over={dragging !== null && over === column.key}
      aria-labelledby="{uid}-col-{c}"
    >
      <header class="mica-board-head">
        {#if columnIcon}{@render columnIcon(column)}{/if}
        <h3 id="{uid}-col-{c}" class="mica-board-title">{column.title}</h3>
        <span class="mica-board-count">
          {formatNumber(column.items.length, locale)}
        </span>
        {#if columnAction}<span class="mica-board-action">
            {@render columnAction(column)}
          </span>{/if}
      </header>
      <ul
        class="mica-board-cards"
        data-column={column.key}
        {@attach sortable(column.key)}
      >
        {#each column.items as item, index (id(item))}
          {@const itemId = id(item)}
          {@const isDragged = dragging === itemId}
          {@const attributes = cardAttributes?.(item)}
          <li class="mica-board-slot" data-id={itemId}>
            <div
              {...attributes}
              class={["mica-board-card", attributes?.class]}
              class:selected={selected === itemId}
              class:grabbed={grabbed === itemId}
              data-card={itemId}
              role="button"
              tabindex="0"
              aria-describedby="{uid}-how"
              onclick={(event) => click(event, itemId)}
              onkeydown={(event) => onKey(event, itemId)}
            >
              {@render card(item, {
                selected: selected === itemId,
                dragging: !!isDragged,
              })}
            </div>
          </li>
        {/each}
        {#if column.items.length === 0 && over !== column.key && empty}
          <li class="mica-board-empty">{@render empty(column)}</li>
        {/if}
      </ul>
    </section>
  {/each}
  <p id="{uid}-how" class="mica-visually-hidden">{words.help}</p>
  <p class="mica-visually-hidden" aria-live="polite">{said}</p>
</div>

<style>
  @layer mica {
    .mica-board {
      display: flex;
      flex: 1;
      align-items: flex-start;
      gap: var(--mica-space-3);
      min-height: 0;
      padding: var(--mica-space-3);
      overflow: auto;
      overscroll-behavior: contain;
    }
    .dragging {
      cursor: grabbing;
      user-select: none;
    }
    /* A column: surface-container-low, corner large. */
    .mica-board-column {
      display: flex;
      /* Columns shrink to share a narrow board, down to the least width;
         past that the board scrolls. They grow to fill a wide one only as
         far as the most width, when an app sets it. */
      flex: 1 1 var(--mica-board-column-width);
      max-width: max(
        var(--mica-board-column-width),
        var(--mica-board-column-max-width)
      );
      min-width: var(--mica-board-column-min-width);
      flex-direction: column;
      gap: var(--mica-space-2);
      min-height: 120px;
      padding: var(--mica-space-2);
      border-radius: var(--mica-shape-large);
      background: var(--mica-surface-container-low);
      transition: box-shadow var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .over {
      box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-primary);
    }
    .mica-board-head {
      display: flex;
      align-items: center;
      gap: var(--mica-space-2);
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-1) 0 var(--mica-space-2);
    }
    .mica-board-title {
      min-width: 0;
      margin: 0;
      overflow: hidden;
      color: var(--mica-on-surface);
      font: var(--mica-type-title-small);
      letter-spacing: var(--mica-tracking-title-small);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .mica-board-count {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      font-variant-numeric: tabular-nums;
    }
    .mica-board-action {
      display: flex;
      margin-left: auto;
    }
    .mica-board-cards {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .mica-board-slot {
      position: relative;
    }
    /* A card: Material 3's outlined card (surface, 1px outline-variant,
       corner medium), with hover and press state layers and elevation 1 on
       hover. */
    .mica-board-card {
      display: flex;
      flex-direction: column;
      gap: var(--mica-space-2);
      padding: var(--mica-space-4);
      border: var(--mica-line-width) solid var(--mica-outline-variant);
      border-radius: var(--mica-shape-medium);
      background: var(--mica-surface);
      box-shadow: var(--mica-elevation-0);
      color: var(--mica-on-surface);
      font: var(--mica-type-body-large);
      letter-spacing: var(--mica-tracking-body-large);
      cursor: pointer;
      outline: none;
      transition:
        background var(--mica-duration-short2) var(--mica-easing-standard),
        border-color var(--mica-duration-short2) var(--mica-easing-standard),
        box-shadow var(--mica-duration-short2) var(--mica-easing-standard);
    }
    .mica-board-card:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        var(--mica-surface)
      );
      box-shadow: var(--mica-elevation-1);
    }
    .mica-board-card:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        var(--mica-surface)
      );
      box-shadow: var(--mica-elevation-0);
    }
    .mica-board-card:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    /* The open or picked card: secondary-container, outlined in primary. */
    .mica-board-card.selected {
      border-color: var(--mica-app-accent);
      background: var(--mica-app-accent-soft);
      color: var(--mica-app-accent-text);
    }
    .mica-board-card.selected:hover {
      background: color-mix(
        in srgb,
        var(--mica-app-accent-text) var(--mica-state-hover),
        var(--mica-app-accent-soft)
      );
    }
    /* Picked up from the keyboard with its DragHandle: dragged, elevation 3. */
    .mica-board-card.grabbed {
      border-color: var(--mica-primary);
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-dragged),
        var(--mica-surface)
      );
      box-shadow: var(--mica-elevation-3);
    }
    /* The card's place while it is dragged: a gap that names the column. */
    .mica-board-slot:global(.ghost) {
      display: grid;
      place-items: center;
      height: var(--mica-control-lg);
      overflow: hidden;
      border: var(--mica-line-width) dashed var(--mica-primary);
      border-radius: var(--mica-shape-medium);
      background: var(--mica-secondary-container);
    }
    .mica-board-slot:global(.ghost) > .mica-board-card {
      display: none;
    }
    .mica-board-slot:global(.ghost)::after {
      content: attr(data-drop);
      color: var(--mica-on-secondary-container);
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
    }
    /* The copy that follows the pointer: a dragged card, elevation 3. */
    .mica-board-slot:global(.flying) {
      z-index: var(--mica-z-popover) !important;
      list-style: none;
      opacity: 1 !important;
      pointer-events: none;
    }
    .mica-board-slot:global(.flying) > .mica-board-card {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-dragged),
        var(--mica-surface)
      );
      box-shadow: var(--mica-elevation-3);
      cursor: grabbing;
    }
    .mica-board-empty {
      display: flex;
      justify-content: center;
      padding: var(--mica-space-4) 0;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
  }
</style>
