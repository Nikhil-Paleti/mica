import { getContext, setContext } from "svelte";

/** Which copy of a demo this is. The gallery renders each demo once per theme. */
export type Pane = { theme: "light" | "dark"; primary: boolean };

const key = Symbol("pane");
export const setPane = (pane: Pane) => setContext(key, pane);
/** Outside the gallery a demo acts as the only (primary) copy. */
export const getPane = (): Pane =>
  getContext<Pane | undefined>(key) ?? { theme: "light", primary: true };
