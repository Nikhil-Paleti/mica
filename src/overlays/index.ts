// mica/overlays: Dialogs, sheets, popovers, tooltips, menus and the command palette.
export {
  default as Menu,
  type MenuAction,
  type MenuChip,
  type MenuHeading,
  type MenuItem,
  type MenuLabels,
  type MenuSeparator,
  type MenuTriggerProps,
} from "./Menu.svelte";
export { default as Sheet, type SheetLabels } from "./Sheet.svelte";
export { default as Dialog, type DialogLabels } from "./Dialog.svelte";
export {
  default as ConfirmDialog,
  type ConfirmDialogLabels,
} from "./ConfirmDialog.svelte";
export { default as Popover, type PopoverTriggerProps } from "./Popover.svelte";
export { default as Tooltip, type TooltipTriggerProps } from "./Tooltip.svelte";
export {
  default as CommandPalette,
  isApple,
  type Command,
  type CommandAction,
  type CommandPaletteLabels,
} from "./CommandPalette.svelte";
