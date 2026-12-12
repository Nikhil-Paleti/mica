// mica's icon set: stroke icons on a 24px grid, drawn with currentColor and a
// 1.5px line (--mica-icon-stroke) at every size. Each icon is SVG path data.
// Apps add their own glyphs with addIcons(); Icon draws both the same way.

const builtin = {
  // Actions
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  search: "M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM20 20l-4.2-4.2",
  edit: "M15.5 4.5l4 4L8.5 19.5 4 20l.5-4.5ZM13 7l4 4",
  trash:
    "M4 6.5h16M9.5 6.5v-2h5v2M6 6.5l1 13a1.5 1.5 0 0 0 1.5 1.5h7a1.5 1.5 0 0 0 1.5-1.5l1-13M10 11v6M14 11v6",
  archive:
    "M3.5 5h17v4h-17ZM5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4",
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM16 9V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3",
  link: "M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1",
  external:
    "M14 4h6v6M20 4l-9 9M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10",
  filter: "M4 6h16M7 12h10M10 18h4",
  sort: "M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5",
  more: "M6.5 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM19.5 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  refresh:
    "M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9M18.5 3v4.5H14M5.5 21v-4.5H10",

  // Arrows
  "chevron-up": "m6 15 6-6 6 6",
  "chevron-down": "m6 9 6 6 6-6",
  "chevron-left": "m15 6-6 6 6 6",
  "chevron-right": "m9 6 6 6-6 6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  "arrow-left": "M19 12H5M11 6l-6 6 6 6",
  "arrow-right": "M5 12h14M13 6l6 6-6 6",

  // Places (sidebar and tab bar)
  home: "M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4V15h-5v5.5h-4A1.5 1.5 0 0 1 4 19Z",
  inbox:
    "M6 4.5h12l3.5 9V18a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-4.5ZM2.5 13.5H8l1.5 2.5h5l1.5-2.5h5.5",
  calendar:
    "M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM3.5 10h17M8 3v4M16 3v4",
  today:
    "M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM3.5 10h17M8 3v4M16 3v4M13 15a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  projects:
    "M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z",
  layers: "M12 3 21 8l-9 5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  checklist:
    "M4 6.5l1.75 1.75L9 5M4 13.5l1.75 1.75L9 12M12.5 7h8M12.5 14h8M12.5 20h8M5.5 20h1",
  list: "M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.5M4 12h.5M4 17.5h.5",
  board:
    "M5 4h3.5A1.5 1.5 0 0 1 10 5.5v13A1.5 1.5 0 0 1 8.5 20H5a1.5 1.5 0 0 1-1.5-1.5v-13A1.5 1.5 0 0 1 5 4ZM15.5 4H19a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 19 14h-3.5a1.5 1.5 0 0 1-1.5-1.5v-7A1.5 1.5 0 0 1 15.5 4Z",
  note: "M6.5 3.5h7L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5ZM13.5 3.5V8H18M8.5 13h7M8.5 16.5h5",
  chart: "M4 20h16M7 16v-4M12 16V8M17 16V9",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4.5 20a7.5 7.5 0 0 1 15 0",
  bot: "M6.5 8.5h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 8.5V5M12 4.5h.5M9.5 13.5v1M14.5 13.5v1M2.5 13v2.5M21.5 13v2.5",
  sidebar:
    "M5.5 4h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9.5 4v16",
  menu: "M4 7h16M4 12h16M4 17h16",

  // Time and habits
  clock: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 7.5V12l3 2",
  timer:
    "M19 13.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM10 2.5h4M12 13.5V10M18 6.5 19.5 5",
  hourglass:
    "M6.5 3.5h11M6.5 20.5h11M7.5 3.5v2.3a4 4 0 0 0 1.6 3.2L12 11.2l2.9-2.2a4 4 0 0 0 1.6-3.2V3.5M7.5 20.5v-2.3a4 4 0 0 1 1.6-3.2l2.9-2.2 2.9 2.2a4 4 0 0 1 1.6 3.2v2.3",
  repeat:
    "M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5",
  target:
    "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  flame:
    "M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.6 3-5.8 3.6-9.3 2.4 1.4 3.9 3.6 4.2 6.1 1-.6 1.6-1.6 1.9-2.8 1.9 1.6 3.3 3.6 3.3 6 0 3.6-2.6 6.2-6.5 6.2Z",

  // Things
  tag: "M3.5 12.1V5A1.5 1.5 0 0 1 5 3.5h7.1a1.5 1.5 0 0 1 1.06.44l7.4 7.4a1.5 1.5 0 0 1 0 2.12l-7.1 7.1a1.5 1.5 0 0 1-2.12 0l-7.4-7.4a1.5 1.5 0 0 1-.44-1.06ZM9.5 8.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  flag: "M5 21V4.5M5 4.5h11l-2 4 2 4H5",
  star: "M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9Z",
  bookmark:
    "M7 3.5h10a1.5 1.5 0 0 1 1.5 1.5v15.5L12 16l-6.5 4.5V5A1.5 1.5 0 0 1 7 3.5Z",
  lightbulb:
    "M9.5 17.5h5M10.5 21h3M12 3a6 6 0 0 0-3.4 10.9c.6.5.9 1.2.9 1.9v1.7h5v-1.7c0-.7.3-1.4.9-1.9A6 6 0 0 0 12 3Z",
  "thumbs-up":
    "M7.5 20.5v-10l3.8-6.6a1.8 1.8 0 0 1 3.3 1.2l-.6 4.4h5a2 2 0 0 1 2 2.4l-1.3 7.1a2.4 2.4 0 0 1-2.3 1.5ZM7.5 10.5h-3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3",
  "thumbs-down":
    "M7.5 3.5v10l3.8 6.6a1.8 1.8 0 0 0 3.3-1.2l-.6-4.4h5a2 2 0 0 0 2-2.4l-1.3-7.1a2.4 2.4 0 0 0-2.3-1.5ZM7.5 13.5h-3a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15ZM10 21h4",
  cloud: "M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10a4.5 4.5 0 0 1-.5 9Z",
  "cloud-off":
    "M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10a4.5 4.5 0 0 1-.5 9ZM4 4l16 16",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4",
  moon: "M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z",

  // Activities: things people track (habits, goals, categories)
  book: "M12 6.5v13M12 6.5C10.5 5 8.5 4.5 4 4.5v13c4.5 0 6.5.5 8 2 1.5-1.5 3.5-2 8-2v-13c-4.5 0-6.5.5-8 2Z",
  dumbbell: "M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11",
  drop: "M12 3.5c3 3.6 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.9 6-10.5Z",
  pen: "M15.5 4.5l4 4L8.5 19.5 4 20l.5-4.5Z",
  music:
    "M9 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM20 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM9 18.5V6l11-2.5v13",

  // Things: interests, hobbies and kit (pair with target and the activities above)
  cpu: "M8 6h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM10 10h4v4h-4ZM9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3",
  server:
    "M5.5 4h13A1.5 1.5 0 0 1 20 5.5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 8.5v-3A1.5 1.5 0 0 1 5.5 4ZM5.5 14h13a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-3A1.5 1.5 0 0 1 5.5 14ZM7.5 7h.5M7.5 17h.5M11 7h5.5M11 17h5.5",
  paddle:
    "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM13.6 16.4l4.6 4.6a2 2 0 0 0 2.8-2.8l-4.6-4.6M21.5 4.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z",
  cog: "M18.5 12a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 5.5V3M12 21v-2.5M5.5 12H3M21 12h-2.5M16.6 7.4l1.75-1.75M5.65 18.35 7.4 16.6M7.4 7.4 5.65 5.65M18.35 18.35 16.6 16.6",
  package:
    "M12 3l8 4.5v9L12 21l-8-4.5v-9ZM4 7.5l8 4.5 8-4.5M12 12v9M8 5.25l8 4.5",
  printer:
    "M7 9V4h10v5M7 17H5.5A1.5 1.5 0 0 1 4 15.5v-5A1.5 1.5 0 0 1 5.5 9h13a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17M7 14h10v6H7ZM16.5 12h.5",
  camera:
    "M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2.5h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5ZM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z",
  compass:
    "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM15.5 8.5l-2 5-5 2 2-5Z",

  // State
  "in-progress":
    "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 7.5a4.5 4.5 0 0 1 0 9Z",
} as const;

export type BuiltinIcon = keyof typeof builtin;
/** A built-in icon's name, or the name of one added with `addIcons`. */
export type IconName = BuiltinIcon | (string & {});

const registry: Record<string, string> = { ...builtin };

/** Names of mica's own icons, for docs and pickers. */
export const iconNames = Object.keys(builtin) as BuiltinIcon[];

/**
 * Add an app's own glyphs (its mark, a domain icon) as path data on the same
 * 24px grid, drawn with strokes. They draw with `Icon` like mica's own.
 * Names already taken by mica are refused, so mica's icons look the same in every app.
 */
export function addIcons(icons: Record<string, string>): void {
  for (const [name, path] of Object.entries(icons)) {
    if (name in builtin) {
      throw new Error(`mica: "${name}" is a built-in icon; pick another name`);
    }
    registry[name] = path;
  }
}

/** The path data for an icon, or undefined if there's none by that name. */
export function iconPath(name: string): string | undefined {
  return registry[name];
}
