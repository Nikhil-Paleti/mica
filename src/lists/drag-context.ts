// Internal: how a DragHandle moves the card or row it sits in from the
// keyboard, and how the rows of a ListGroup or a NavItem join a ListDrag. Board
// and ListDrag provide them; a DragHandle finds its item's id from the nearest [data-card]
// (a Board card) or [data-drag-id] (a row). Not exported from mica.
import { getContext, setContext } from "svelte";
import type { Attachment } from "svelte/attachments";

export type DragDirection = "up" | "down" | "left" | "right";

export interface KeyboardDrag {
  /** The item picked up from the keyboard, by id, or null. */
  readonly grabbed: string | null;
  grab(id: string): void;
  step(id: string, direction: DragDirection): void;
  release(id: string): void;
  revert(id: string): void;
}

const key = Symbol("mica-keyboard-drag");

export const provideKeyboardDrag = (drag: KeyboardDrag): void => {
  setContext(key, drag);
};

export const keyboardDrag = (): KeyboardDrag | undefined =>
  getContext<KeyboardDrag | undefined>(key);

/** What a ListGroup or a NavItem inside a ListDrag uses. */
export interface ListDragGroups {
  /** Makes a group's row list draggable; `group` is its key. */
  rows(group: string | undefined): Attachment<HTMLElement>;
  /** The key of the group whose header a dragged row is over, or null. */
  readonly over: string | null;
}

const listKey = Symbol("mica-list-drag");

export const provideListDrag = (drag: ListDragGroups): void => {
  setContext(listKey, drag);
};

export const listDrag = (): ListDragGroups | undefined =>
  getContext<ListDragGroups | undefined>(listKey);

/**
 * Runs `done` once the click the browser sends after a drop has passed. When
 * a row is let go with no slot changed, Sortable waits for that click to hold
 * it back, and with none sent it would take the person's next one, anywhere on
 * the page. So it gets one here, on the body, where it opens nothing.
 */
export const afterDrop = (done: () => void): void => {
  setTimeout(() => {
    done();
    document.body.dispatchEvent(new MouseEvent("click"));
  });
};

/**
 * Sortable's `invertedSwapThreshold`, for a row brought over one in another
 * list: past its middle it goes below, before it above. At its default, 1, the
 * exact middle counts as neither and the row stays where it was. A little more
 * lets the two halves meet.
 */
export const halves = 1.01;
