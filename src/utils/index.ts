// mica/utils: Small helpers the components share, for apps that need them too.
export { containKeys, portal, themeHere } from "./floating";
export { edge, step, typeahead } from "./list";
export {
  findMarks,
  splitMarks,
  tidyMarks,
  type TextMark,
  type TextPattern,
} from "./marks";
export { match, rank, type Match } from "./match";
export type { Option } from "./option";
export {
  addDays,
  addMinutes,
  addMonths,
  formatDate,
  formatTime,
  fromISODate,
  monthGrid,
  parseTime,
  toISODate,
} from "./dates";
export {
  formatDuration,
  parseDuration,
  type DurationOptions,
  type DurationUnits,
} from "./duration";
export {
  formatInstant,
  formatRelative,
  toInstant,
  type Instant,
} from "./relative";
export {
  dateTimeFormat,
  formatNumber,
  listFormat,
  numberFormat,
  plural,
  pluralRules,
  relativeTimeFormat,
  withLabels,
  type PluralForms,
} from "./locale";
export { motionDuration, motionSafe, reducedMotion } from "./motion.svelte";
