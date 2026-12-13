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
  const attributes = doc.props
    .filter((prop) => prop.name !== "children")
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
