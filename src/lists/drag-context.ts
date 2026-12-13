// Internal: how a DragHandle inside a Board card moves that card from the
// keyboard. Board provides it; a DragHandle finds its card's id from the
// nearest [data-card] and calls these. Not exported from mica.
import { getContext, setContext } from "svelte";

export type DragDirection = "up" | "down" | "left" | "right";

export interface KeyboardDrag {
  /** The card picked up from the keyboard, by id, or null. */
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
