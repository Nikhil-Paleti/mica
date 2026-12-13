// mica/icons/extra: icons for activities, interests and hobbies (reading,
// workouts, music, hardware, sports). Most apps don't need them, so they
// sit apart from mica's main set. Add them once, where the app starts:
//
//   import { addIcons } from "mica/icons";
//   import { extraIcons } from "mica/icons/extra";
//   addIcons(extraIcons);
//
// Then draw them with Icon like any other: <Icon name="dumbbell" />. In 0.13
// they are also still built in (deprecated), so Icon draws them without
// this; 0.14 takes them out of the built-in set.

/** Path data for each extra icon, on the same 24px stroke grid as mica's. */
export const extraIcons = {
  // Activities: things people track (habits, goals, categories).
  book: "M12 6.5v13M12 6.5C10.5 5 8.5 4.5 4 4.5v13c4.5 0 6.5.5 8 2 1.5-1.5 3.5-2 8-2v-13c-4.5 0-6.5.5-8 2Z",
  dumbbell: "M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11",
  drop: "M12 3.5c3 3.6 6 7 6 10.5a6 6 0 0 1-12 0c0-3.5 3-6.9 6-10.5Z",
  pen: "M15.5 4.5l4 4L8.5 19.5 4 20l.5-4.5Z",
  music:
    "M9 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM20 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM9 18.5V6l11-2.5v13",

  // Interests, hobbies and kit.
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
  compass:
    "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM15.5 8.5l-2 5-5 2 2-5Z",
} as const;

/** The name of an extra icon. */
export type ExtraIcon = keyof typeof extraIcons;

/** Names of the extra icons, for docs and pickers. */
export const extraIconNames = Object.keys(extraIcons) as ExtraIcon[];
