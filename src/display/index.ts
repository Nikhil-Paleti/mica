// mica/display: Badges, keys, stats, status dots, media, link chips and highlights.
export { default as Kbd, type KbdLabels } from "./Kbd.svelte";
export { default as Badge, type BadgeColor } from "./Badge.svelte";
export {
  default as StatusDot,
  dotStates,
  type DotState,
} from "./StatusDot.svelte";
export { default as Stat } from "./Stat.svelte";
export { default as Highlight } from "./Highlight.svelte";
export {
  default as MediaThumbnail,
  type MediaThumbnailLabels,
} from "./MediaThumbnail.svelte";
export { default as LinkChip, type LinkChipLabels } from "./LinkChip.svelte";
/** A length of time as a clock ("12:34"); MediaThumbnail and TimerBar both use it. */
export { formatLength } from "../utils/dates";
