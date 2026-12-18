import type { IconName } from "../icons/icons";

/**
 * One choice in a control that picks from a list: Select, Combobox,
 * RadioGroup, SegmentedControl, ToggleGroup, Tabs and TabBar all take these.
 * A control draws the optional parts it has room for and ignores the rest.
 */
export interface Option<T = string> {
  /** What the control gives back when this is picked. */
  value: T;
  /** Visible text. Also the accessible name when only the icon shows. */
  label: string;
  /**
   * Muted text on the right: a key hint ("1") or a short value. A
   * SegmentedControl draws it as a key cap, hidden on touch screens.
   */
  hint?: string;
  /** One line under the label, where the control has room (RadioGroup). */
  description?: string;
  /** An icon before the label, where the control draws one (ToggleGroup). */
  icon?: IconName;
  disabled?: boolean;
}
