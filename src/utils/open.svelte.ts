import { untrack } from "svelte";

/**
 * Calls `onopenchange` with the new state each time a layer's `open` changes,
 * whatever changed it: a click, a key, a pick, or the app through
 * `bind:open`. Not called for the state it starts in. Call it while the
 * component initialises.
 */
export function reportOpen(
  open: () => boolean,
  onopenchange: () => ((open: boolean) => void) | undefined,
): void {
  let last = untrack(open);
  $effect.pre(() => {
    const now = open();
    if (now === last) return;
    last = now;
    untrack(() => onopenchange()?.(now));
  });
}
