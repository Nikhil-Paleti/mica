import { getContext, setContext } from "svelte";

const KEY = Symbol("mica-split-view");

/** What a SplitView tells the SidePanels inside it. */
export class SplitState {
  /** How many SidePanels are open in it right now. */
  shown = $state(0);
  #docked: () => boolean;

  constructor(docked: () => boolean) {
    this.#docked = docked;
  }

  /** The screen is wide enough for the panel to sit beside the content. */
  get docked(): boolean {
    return this.#docked();
  }
}

export const setSplit = (state: SplitState): SplitState =>
  setContext(KEY, state);

export const getSplit = (): SplitState | undefined => getContext(KEY);
