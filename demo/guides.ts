// The written guides from docs/, each a page of the docs site at /<id>/.
// An id must not be a group's, since groups have addresses of the same shape.
import { repo } from "./links.ts";

// demo/docs/plugin.ts turns their Markdown into HTML when the site builds.
export type Guide = {
  id: string;
  name: string;
  /** The file in docs/. */
  file: string;
  about: string;
};

export const guides: Guide[] = [
  {
    id: "getting-started",
    name: "Getting started",
    file: "getting-started.md",
    about:
      "Install mica, import its styles, use a component, set light, dark and your app's color, and change a component from your app.",
  },
  {
    id: "theming",
    name: "Theming",
    file: "theming.md",
    about:
      "Light and dark, your app's color, changing a token and every token mica has, with its light and dark values.",
  },
  {
    id: "guidelines",
    name: "Guidelines",
    file: "guidelines.md",
    about:
      "The rules every app on mica follows on type, color, layout, motion, accessibility and writing.",
  },
  {
    id: "interaction-patterns",
    name: "Interaction patterns",
    file: "patterns.md",
    about:
      "Where actions go and how they behave in every app built on mica, from creating things to confirmations.",
  },
  {
    id: "apple-apps",
    name: "Apple apps",
    file: "apple.md",
    about:
      "How an iPhone, iPad, Mac or Watch app looks: Apple's parts, mica's colors and font, and what differs from the web.",
  },
  {
    id: "flutter-apps",
    name: "Flutter apps",
    file: "flutter.md",
    about:
      "Add mica's colors, font and shapes to a Flutter app, for iPhone, Mac, Windows and Android.",
  },
];

/**
 * GitHub's anchor for a heading's Markdown: lower case, punctuation dropped,
 * - for each space.
 */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\w\- ]/g, "")
    .replace(/ /g, "-");

/**
 * Points a guide's links into the site: another guide becomes its page (or
 * its Markdown twin, for agents), any other file in the repo its page on
 * GitHub. Web addresses and anchors stay as they are.
 */
export function relink(markdown: string, toGuide: (id: string) => string) {
  return markdown.replace(/\]\(([^)\s]+)\)/g, (match, target: string) => {
    if (/^([a-z]+:|#)/.test(target)) return match;
    const [file = "", hash] = target.split("#");
    const guide = guides.find((g) => g.file === file);
    const anchor = hash ? `#${hash}` : "";
    if (guide) return `](${toGuide(guide.id)}${anchor})`;
    const path = new URL(file, "https://x/docs/").pathname.slice(1);
    return `](${repo}/blob/main/${path}${anchor})`;
  });
}
