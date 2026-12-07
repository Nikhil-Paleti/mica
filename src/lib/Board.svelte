<script lang="ts" module>
  export interface BoardColumn<T> {
    /** Stable key, passed back in `onmove`. */
    key: string;
    title: string;
    items: T[];
  }

  export interface CardState {
    selected: boolean;
    dragging: boolean;
  }
</script>

<script lang="ts" generics="T">
  import type { Snippet } from "svelte";

  interface Props {
    columns: BoardColumn<T>[];
    /** A stable id for an item. */
    id: (item: T) => string;
    /** The card's content. mica draws the card itself. */
    card: Snippet<[T, CardState]>;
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
    /** Text in the drop gap. */
    dropText?: (column: BoardColumn<T>) => string;
    /** Name of the board. */
    label?: string;
    class?: string;
  }

  let {
    columns,
    id,
    card,
    onmove,
    onopen,
    selected,
    columnIcon,
    columnAction,
    empty,
    dropText = (column) => `Move to ${column.title}`,
    label = "Board",
    class: className = "",
  }: Props = $props();

  const uid = $props.id();

  interface Drag {
    id: string;
    x: number;
    y: number;
    dx: number;
    dy: number;
    active: boolean;
    over: string | null;
    index: number;
  }

  let drag: Drag | null = $state(null);
  /** True between the end of a real drag and the click that follows it. */
  let dragged = false;
  let said = $state("");
  const columnEls: Record<string, HTMLElement> = {};
  let board: HTMLElement | undefined = $state();

  function find(itemId: string): { col: number; row: number } | null {
    for (let col = 0; col < columns.length; col++) {
      const row = columns[col]!.items.findIndex((item) => id(item) === itemId);
      if (row >= 0) return { col, row };
    }
    return null;
  }

  function focusCard(itemId: string) {
    requestAnimationFrame(() =>
      board
        ?.querySelector<HTMLElement>(`[data-card="${CSS.escape(itemId)}"]`)
        ?.focus(),
    );
  }

  const controls =
    "button, a[href], input, select, textarea, label, summary, [contenteditable], [data-no-drag]";

  function down(event: PointerEvent, itemId: string) {
    if (event.button !== 0) return;
    const target = event.target as Element;
    // A DragHandle drags with any pointer, touch included. Elsewhere touch
    // scrolls the board and a tap opens the card; other controls in the card
    // keep their own presses.
    const handle = target.closest("[data-drag-handle]");
    if (!handle) {
      if (event.pointerType === "touch") return;
      if (target.closest(controls)) return;
    } else {
      event.preventDefault();
    }
    drag = {
      id: itemId,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      dy: 0,
      active: false,
      over: null,
      index: 0,
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up, { once: true });
    window.addEventListener("pointercancel", abort, { once: true });
    window.addEventListener("keydown", cancel, true);
  }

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

  function move(event: PointerEvent) {
    if (!drag) return;
    drag.dx = event.clientX - drag.x;
    drag.dy = event.clientY - drag.y;
    if (!drag.active && Math.hypot(drag.dx, drag.dy) > 5) drag.active = true;
    if (!drag.active) return;
    const target = targetAt(event.clientX, event.clientY);
    drag.over = target?.key ?? null;
    drag.index = target?.index ?? 0;
  }

  /** The column under the pointer and the place in it, counting the other cards. */
  function targetAt(x: number, y: number) {
    for (const [key, el] of Object.entries(columnEls)) {
      const box = el.getBoundingClientRect();
      if (x < box.left || x > box.right) continue;
      const cards = [...el.querySelectorAll<HTMLElement>("[data-card]")].filter(
        (c) => c.dataset.card !== drag?.id,
      );
      const index = cards.findIndex((c) => {
        const b = c.getBoundingClientRect();
        return y < b.top + b.height / 2;
      });
      return { key, index: index === -1 ? cards.length : index };
    }
    return null;
  }

  function up() {
    stop();
    const done = drag;
    drag = null;
    if (!done?.active) return;
    // Swallow the click the browser sends after the drop.
    dragged = true;
    setTimeout(() => (dragged = false));
    const at = find(done.id);
    if (!at || !done.over) return;
    commit(columns[at.col]!.items[at.row]!, done.over, done.index);
  }

  function abort() {
    stop();
    drag = null;
  }

  function cancel(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    event.preventDefault();
    stop();
    drag = null;
  }

  function stop() {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", abort);
    window.removeEventListener("keydown", cancel, true);
  }

  function commit(item: T, to: string, index: number) {
    const column = columns.find((c) => c.key === to);
    onmove?.(item, to, index);
    if (column) said = `Moved to ${column.title}, position ${index + 1}`;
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
      // Move the card.
      if (dc) {
        const to = columns[at.col + dc];
        if (!to) return;
        commit(item, to.key, Math.min(at.row, to.items.length));
      } else {
        const index = at.row + dr;
        if (index < 0 || index >= column.items.length) return;
        commit(item, column.key, index);
      }
      focusCard(itemId);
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

  /** Where the drop gap goes in a column, counting the dragged card if it's there. */
  function gapAt(column: BoardColumn<T>): number {
    if (!drag?.active || drag.over !== column.key) return -1;
    let seen = 0;
    for (let k = 0; k < column.items.length; k++) {
      if (id(column.items[k]!) === drag.id) continue;
      if (seen === drag.index) return k;
      seen++;
    }
    return column.items.length;
  }
</script>

<div
  bind:this={board}
  class="board {className}"
  class:dragging={drag?.active}
  role="group"
  aria-label={label}
>
  {#each columns as column (column.key)}
    {@const gap = gapAt(column)}
    <section
      class="column"
      class:over={drag?.active && drag.over === column.key}
      aria-labelledby="{uid}-{column.key}"
    >
      <header class="head">
        {#if columnIcon}{@render columnIcon(column)}{/if}
        <h3 id="{uid}-{column.key}" class="title">{column.title}</h3>
        <span class="count">{column.items.length}</span>
        {#if columnAction}<span class="action">
            {@render columnAction(column)}
          </span>{/if}
      </header>
      <ul class="cards" bind:this={columnEls[column.key]}>
        {#each column.items as item, index (id(item))}
          {@const itemId = id(item)}
          {@const isDragged = drag?.active && drag.id === itemId}
          {#if index === gap}<li class="gap">{dropText(column)}</li>{/if}
          <li
            class="slot"
            style:transform={isDragged
              ? `translate(${drag?.dx}px, ${drag?.dy}px) rotate(1.5deg)`
              : undefined}
          >
            <div
              class="card"
              class:selected={selected === itemId}
              class:lifted={isDragged}
              data-card={itemId}
              role="button"
              tabindex="0"
              aria-describedby="{uid}-how"
              onpointerdown={(event) => down(event, itemId)}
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
        {#if gap === column.items.length}<li class="gap">
            {dropText(column)}
          </li>{/if}
        {#if column.items.length === 0 && gap < 0 && empty}
          <li class="empty">{@render empty(column)}</li>
        {/if}
      </ul>
    </section>
  {/each}
  <p id="{uid}-how" class="sr">
    Enter opens. Arrow keys move between cards. Shift and an arrow key moves the
    card.
  </p>
  <p class="sr" aria-live="polite">{said}</p>
</div>

<style>
  .board {
    display: flex;
    flex: 1;
    align-items: flex-start;
    gap: 10px;
    min-height: 0;
    padding: var(--mica-space-3);
    overflow: auto;
    overscroll-behavior: contain;
  }
  .dragging {
    cursor: grabbing;
    user-select: none;
  }
  .column {
    display: flex;
    flex: 0 0 264px;
    flex-direction: column;
    gap: var(--mica-space-2);
    min-height: 120px;
    padding: var(--mica-space-2);
    border-radius: var(--mica-radius-xl);
    background: var(--mica-bg-subtle);
    transition: box-shadow var(--mica-duration-fast) var(--mica-ease);
  }
  .over {
    box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-accent);
  }
  .head {
    display: flex;
    align-items: center;
    gap: var(--mica-space-2);
    height: 28px;
    padding: 0 var(--mica-space-1) 0 6px;
  }
  .title {
    min-width: 0;
    margin: 0;
    overflow: hidden;
    color: var(--mica-text);
    font: var(--mica-type-label);
    letter-spacing: var(--mica-tracking-normal);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    color: var(--mica-text-3);
    font: var(--mica-type-small);
    font-variant-numeric: tabular-nums;
  }
  .action {
    display: flex;
    margin-left: auto;
  }
  .cards {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .slot {
    position: relative;
  }
  .card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px var(--mica-space-3);
    border: var(--mica-line-width) solid var(--mica-line);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-surface);
    box-shadow: var(--mica-shadow-sm);
    color: var(--mica-text);
    font: var(--mica-type-body);
    cursor: pointer;
    outline: none;
    transition:
      border-color var(--mica-duration-fast) var(--mica-ease),
      box-shadow var(--mica-duration-fast) var(--mica-ease);
  }
  .card:hover {
    border-color: var(--mica-line-strong);
  }
  .card:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: 1px;
  }
  .card.selected {
    border-color: var(--mica-accent);
    box-shadow: 0 0 0 1px var(--mica-accent);
  }
  .card.lifted {
    position: relative;
    z-index: var(--mica-z-popover);
    box-shadow: var(--mica-shadow);
    cursor: grabbing;
    opacity: 0.94;
  }
  .gap {
    display: grid;
    place-items: center;
    height: 44px;
    border: var(--mica-line-width) dashed var(--mica-accent);
    border-radius: var(--mica-radius-lg);
    background: var(--mica-accent-soft);
    color: var(--mica-accent-text);
    font: var(--mica-type-small);
  }
  .empty {
    display: flex;
    justify-content: center;
    padding: var(--mica-space-4) 0;
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
</style>
