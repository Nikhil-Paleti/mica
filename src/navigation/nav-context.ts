// Internal: tells a NavSection that it sits inside a Sidebar, whose own nav
// landmark already holds it, so the section is a named group there rather
// than a second nav landmark.
import { getContext, setContext } from "svelte";

const key = Symbol("mica-sidebar-nav");

/** Called by Sidebar for everything inside it. */
export const provideNav = (): void => {
  setContext(key, true);
};

/** True inside a Sidebar's nav landmark. */
export const insideNav = (): boolean => getContext<boolean>(key) === true;
