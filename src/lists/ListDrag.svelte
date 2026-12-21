<script lang="ts" module>
  /** A row moved in a ListDrag. */
  export interface ListMove {
    /** The row's `dragId`. */
    id: string;
    /** The key of the group it was in; left out for a group with no key. */
    from?: string;
    /** The key of the group it goes to; left out for a group with no key. */
    to?: string;
    /**
     * Its new place in `to`, counting the other rows there (0 is the top).
     * Left out when it was dropped on the group's header: put it where that
     * group keeps new rows, such as its end.
     */
    index?: number;
  }

  /** The words a ListDrag says of its own. Pass any of them in `labels`. */
  export interface ListDragLabels {
    /** Said after a row moves, given its place (1 is the top) and its group's title, if it has one. */
    moved: (position: number, group?: string) => string;
    /** Said when a DragHandle picks a row up from the keyboard. */
    grabbed: (position: number, group?: string) => string;
    /** Said when the row is put down. */
    dropped: (position: number, group?: string) => string;
    /** Said when Escape puts the row back. */
    reverted: (position: number, group?: string) => string;
    /** Said after a row is dropped on a group's header, given the group's title. */
    into: (group: string) => string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Sortable from "sortablejs";
  import { withLabels } from "../utils/locale";
  import { motionDuration } from "../utils/motion.svelte";
  import {
    provideKeyboardDrag,
    provideListDrag,
    type DragDirection,
  } from "./drag-context";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /**
     * ListGroups whose ListRows (or ColumnRows) have a `dragId`. Give each
     * group a `key`: a row dropped on a group's header, open or folded, moves
     * into that group.
     */
    children: Snippet;
    /**
     * Called when a row is dropped somewhere new, or moved by its DragHandle
     * from the keyboard: its id, the group it left and the group and place it
     * goes to. Move it in your data; mica puts nothing in place itself.
     */
    onmove?: (move: ListMove) => void;
    /** Only a DragHandle in the row drags it, not a press anywhere on the row. */
    handle?: boolean;
    /**
     * Its own words, for another language; each one left out stays English.
     * `moved`, `grabbed`, `dropped`, `reverted`: (position, group) =>
     * "Moved to Todo, position 2", "Picked up in …", "Dropped in …", "Put
     * back in …"; with no group title, "Moved to position 2", "Picked up,
     * position 2" and so on. `into`: (group) => "Moved to Todo".
     */
    labels?: Partial<ListDragLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    children,
    onmove,
    handle = false,
    labels,
    class: className,
    ref = $bindable(null),
    onclickcapture,
    ondragstart,
    onfocusout,
    ...rest
  }: Props = $props();

  type Say = ListDragLabels["moved"];
  const say =
    (grouped: string, alone: string): Say =>
    (position, group) =>
      group
        ? `${grouped} ${group}, position ${position}`
        : `${alone}, position ${position}`;
  const words = $derived(
    withLabels<ListDragLabels>(
      {
        moved: (position, group) =>
          group
            ? `Moved to ${group}, position ${position}`
            : `Moved to position ${position}`,
        grabbed: say("Picked up in", "Picked up"),
        dropped: say("Dropped in", "Dropped"),
        reverted: say("Put back in", "Put back"),
        into: (group) => `Moved to ${group}`,
      },
      labels,
    ),
  );

  const uid = $props.id();
  /** The row being dragged by pointer, by id. */
  let dragging: string | null = $state(null);
  /** The key of the group header a dragged row is over. */
  let over: string | null = $state(null);
  /** True between the end of a drag and the click that follows it. */
  let dragged = false;
  let said = $state("");

  // Rows are found in the page, in the order they are drawn: each group's
  // list carries its key in data-drag-group, each row its id in data-drag-id.
  const lists = () =>
    [...(ref?.querySelectorAll<HTMLElement>("[data-drag-group]") ?? [])].filter(
      (list) => list.closest(".mica-list-drag") === ref,
    );
  const rowsOf = (list: HTMLElement) => [
    ...list.querySelectorAll<HTMLElement>(":scope > [data-drag-id]"),
  ];
  const groupOf = (list: HTMLElement) => list.dataset.dragGroup || undefined;
  const titleOf = (list: HTMLElement) =>
    list
      .closest(".mica-list-group")
      ?.querySelector(".mica-list-group-title")
      ?.textContent?.trim() || undefined;

  function find(id: string) {
    for (const list of lists()) {
      const index = rowsOf(list).findIndex((row) => row.dataset.dragId === id);
      if (index >= 0) return { list, index };
    }
    return null;
  }

  function commit(move: ListMove, list?: HTMLElement) {
    onmove?.(move);
    if (move.index !== undefined)
      said = words.moved(move.index + 1, list && titleOf(list));
  }

  /** The group header under the pointer while a row is dragged. */
  function track(event: PointerEvent | TouchEvent) {
    const point = "touches" in event ? event.touches[0] : event;
    if (!point) return;
    const head = document
      .elementFromPoint(point.clientX, point.clientY)
      ?.closest<HTMLElement>("[data-drop-group]");
    over =
      head && head.closest(".mica-list-drag") === ref
        ? (head.dataset.dropGroup ?? null)
        : null;
  }

  const controls =
    "button, a[href], input, select, textarea, label, summary, [contenteditable], [data-no-drag]";

  /**
   * Attachment for one group's list. Sortable moves the row's element while
   * it is dragged; on drop the element goes back and the app moves the row
   * through `onmove`, so Svelte stays the owner of the list.
   */
  function rows(group: string | undefined) {
    return (list: HTMLElement) => {
      list.dataset.dragGroup = group ?? "";
      let home: { parent: Node; next: Node | null } | null = null;
      let cancelled = false;

      function listen(on: boolean) {
        const method = on ? "addEventListener" : "removeEventListener";
        window[method]("keydown", escape as EventListener, true);
        for (const type of ["pointermove", "touchmove"])
          window[method](type, track as EventListener, true);
      }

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
        draggable: "[data-drag-id]",
        ...(handle ? { handle: "[data-drag-handle]" } : {}),
        // Controls in a row keep their presses; the row's own link or
        // button and a DragHandle drag it.
        filter: (event) => {
          const target = event.target as Element;
          return (
            !target.closest("[data-drag-handle], .mica-row-open-text") &&
            !!target.closest(controls)
          );
        },
        preventOnFilter: false,
        // On touch, a hold starts a drag, so a swipe still scrolls the list
        // and a tap still opens the row.
        delay: 180,
        delayOnTouchOnly: true,
        touchStartThreshold: 6,
        forceFallback: true,
        fallbackOnBody: true,
        fallbackTolerance: 4,
        animation: motionDuration(150),
        easing: "cubic-bezier(0.2, 0, 0, 1)",
        ghostClass: "mica-list-drag-ghost",
        chosenClass: "mica-list-drag-chosen",
        fallbackClass: "mica-list-drag-flying",
        onStart(event) {
          home = {
            parent: event.item.parentNode!,
            next: event.item.nextSibling,
          };
          cancelled = false;
          dragging = event.item.dataset.dragId ?? null;
          listen(true);
        },
        onEnd(event) {
          listen(false);
          const head = over;
          over = null;
          const id = event.item.dataset.dragId;
          const from = event.from as HTMLElement;
          const to = event.to as HTMLElement;
          const index = event.newDraggableIndex ?? 0;
          const moved = to !== from || index !== event.oldDraggableIndex;
          // Put the element back where Svelte left it.
          if (home) home.parent.insertBefore(event.item, home.next);
          home = null;
          dragging = null;
          // Swallow the click the browser sends after the drop.
          dragged = true;
          setTimeout(() => (dragged = false));
          if (cancelled || !id) return;
          if (head !== null) {
            // Dropped on a group's header: into that group.
            if (head === groupOf(from)) return;
            onmove?.({ id, from: groupOf(from), to: head });
            const title = ref
              ?.querySelector(
                `[data-drop-group="${CSS.escape(head)}"] .mica-list-group-title`,
              )
              ?.textContent?.trim();
            said = words.into(title || head);
            return;
          }
          if (moved)
            commit({ id, from: groupOf(from), to: groupOf(to), index }, to);
        },
      });
      return () => {
        listen(false);
        instance.destroy();
      };
    };
  }

  provideListDrag({
    rows,
    get over() {
      return over;
    },
  });

  // Keyboard dragging with a DragHandle in a row: Space picks it up, up and
  // down move it a place (on into the next or last group at an end), Space or
  // Enter puts it down and Escape moves it back where it started.
  let grabbed: string | null = $state(null);
  let origin: { group?: string; index: number } | null = null;

  function announce(id: string, text: Say) {
    const here = find(id);
    if (here) said = text(here.index + 1, titleOf(here.list));
  }

  function focusHandle(id: string) {
    requestAnimationFrame(() =>
      ref
        ?.querySelector<HTMLElement>(
          `[data-drag-id="${CSS.escape(id)}"] [data-drag-handle]`,
        )
        ?.focus(),
    );
  }

  function step(id: string, direction: DragDirection) {
    if (direction === "left" || direction === "right") return;
    const here = find(id);
    if (!here) return;
    const all = lists();
    const at = all.indexOf(here.list);
    const count = rowsOf(here.list).length;
    let list = here.list;
    let index = here.index + (direction === "up" ? -1 : 1);
    if (index < 0) {
      // Past the top: the end of the group above.
      const above = all[at - 1];
      if (!above) return;
      list = above;
      index = rowsOf(above).length;
    } else if (index >= count) {
      // Past the bottom: the top of the group below.
      const below = all[at + 1];
      if (!below) return;
      list = below;
      index = 0;
    }
    commit({ id, from: groupOf(here.list), to: groupOf(list), index }, list);
    focusHandle(id);
  }

  provideKeyboardDrag({
    get grabbed() {
      return grabbed;
    },
    grab(id) {
      const here = find(id);
      if (!here) return;
      grabbed = id;
      origin = { group: groupOf(here.list), index: here.index };
      announce(id, words.grabbed);
    },
    step(id, direction) {
      if (grabbed === id) step(id, direction);
    },
    release(id) {
      if (grabbed !== id) return;
      grabbed = null;
      origin = null;
      announce(id, words.dropped);
    },
    revert(id) {
      if (grabbed !== id) return;
      const from = origin;
      grabbed = null;
      origin = null;
      const here = find(id);
      if (!from || !here) return;
      const group = groupOf(here.list);
      if (group !== from.group || here.index !== from.index) {
        onmove?.({ id, from: group, to: from.group, index: from.index });
        focusHandle(id);
      }
      const list = lists().find((l) => groupOf(l) === from.group);
      said = words.reverted(from.index + 1, list && titleOf(list));
    },
  });

  /** Focus leaving the list puts a row picked up from the keyboard down. */
  function focusOut(
    event: FocusEvent & { currentTarget: EventTarget & HTMLDivElement },
  ) {
    onfocusout?.(event);
    if (grabbed === null) return;
    const next = event.relatedTarget as Node | null;
    if (next && ref?.contains(next)) return;
    // A row that moved groups is drawn anew and refocused a frame later.
    const id = grabbed;
    requestAnimationFrame(() => {
      if (grabbed !== id) return;
      if (ref?.contains(document.activeElement)) return;
      grabbed = null;
      origin = null;
    });
  }
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-list-drag", className]}
  class:dragging={dragging !== null}
  class:into={over !== null}
  onclickcapture={(event) => {
    // The click a drop leaves behind doesn't open the row.
    if (dragged) {
      event.preventDefault();
      event.stopPropagation();
    }
    onclickcapture?.(event);
  }}
  ondragstart={(event) => {
    // Links in a row would start the browser's own drag.
    if ((event.target as Element).closest?.("[data-drag-id]"))
      event.preventDefault();
    ondragstart?.(event);
  }}
  onfocusout={focusOut}
>
  {@render children()}
  <p class="mica-visually-hidden" aria-live="polite">{said}</p>
</div>

<style>
  @layer mica {
    .mica-list-drag.dragging {
      cursor: grabbing;
      user-select: none;
      -webkit-user-select: none;
    }
    /* A long press drags on touch, so it shouldn't open a link's menu. */
    .mica-list-drag :global([data-drag-id]) {
      -webkit-touch-callout: none;
    }
    /* Picked up from the keyboard with its DragHandle: the dragged state
       layer over the row, outlined in primary. */
    .mica-list-drag
      :global([data-drag-id]:has([data-drag-handle][aria-pressed="true"])) {
      z-index: 1;
      background: color-mix(
        in srgb,
        var(--mica-on-secondary-container) var(--mica-state-dragged),
        var(--mica-secondary-container)
      );
      box-shadow: inset 0 0 0 var(--mica-line-width-strong) var(--mica-primary);
    }
    /* The row's place while it is dragged: an empty slot. */
    .mica-list-drag :global(.mica-list-drag-ghost) {
      background: var(--mica-secondary-container);
      outline: var(--mica-line-width) dashed var(--mica-primary);
      outline-offset: calc(-1 * var(--mica-space-1));
    }
    .mica-list-drag :global(.mica-list-drag-ghost > *) {
      visibility: hidden;
    }
    /* Over a group's header, the row goes into that group, not the slot. */
    .into :global(.mica-list-drag-ghost) {
      display: none;
    }
    /* The copy that follows the pointer, drawn on the page's body: a
       dragged list item, lifted to elevation 4 with the dragged state
       layer. */
    :global(.mica-list-drag-flying) {
      z-index: var(--mica-z-popover) !important;
      border: 0 !important;
      border-radius: var(--mica-shape-extra-small);
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-dragged),
        var(--mica-surface-container-high)
      ) !important;
      box-shadow: var(--mica-elevation-4);
      list-style: none;
      opacity: 1 !important;
      cursor: grabbing;
      pointer-events: none;
    }
  }
</style>
