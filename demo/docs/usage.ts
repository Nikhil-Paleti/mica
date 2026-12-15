// A starting snippet for a component, built from its props: the import from
// its group and the tag with every required prop. Bindable values show as
// bind:, and a component that takes children wraps some text.
import type { ComponentDoc, Prop } from "./props";

const BIND = new Set(["value", "checked", "open", "pressed", "selected"]);

const literal = (type: string) => type.match(/^"([^"]*)"/)?.[1];

function attribute(prop: Prop) {
  if (prop.bindable && BIND.has(prop.name)) return `bind:${prop.name}`;
  if (!prop.required) return undefined;
  if (prop.type === "boolean") return prop.name;
  if (prop.type === "string") return `${prop.name}="…"`;
  const first = literal(prop.type);
  if (first !== undefined) return `${prop.name}="${first}"`;
  return `${prop.name}={${prop.name}}`;
}

export function usage(doc: ComponentDoc) {
  const children = doc.props.find((prop) => prop.name === "children");
  const takesText = children && /^Snippet(<\[\]>)?$/.test(children.type);
  // A control that holds a value (Select, DateField) is opened by people,
  // not the app, so its open state stays out of the starting snippet.
  const holdsValue = doc.props.some(
    (prop) => prop.bindable && prop.name !== "open" && BIND.has(prop.name),
  );
  const attributes = doc.props
    .filter((prop) => prop.name !== "children")
    .filter((prop) => !(holdsValue && prop.name === "open"))
    .map(attribute)
    .filter((text): text is string => !!text);
  const open = attributes.length
    ? attributes.join(" ").length > 50
      ? `<${doc.name}\n  ${attributes.join("\n  ")}\n`
      : `<${doc.name} ${attributes.join(" ")}`
    : `<${doc.name}`;
  const tag = takesText
    ? `${open}>…</${doc.name}>`
    : children
      ? `${open}>\n  …\n</${doc.name}>`
      : `${open} />`;
  return `import { ${doc.name} } from "mica/${doc.group}";\n\n${tag}`;
}

/** What else a component takes and passes on, e.g. button attributes. */
export function restNote(doc: ComponentDoc) {
  const types = doc.rest.map((type) =>
    type.startsWith("HTML")
      ? `${type.replace(/^HTML|Attributes$/g, "").toLowerCase() || "element"} attributes (${type})`
      : type,
  );
  return types.length
    ? `Also takes ${types.join(", ")}, passed to its element.`
    : undefined;
}
