// Reads each component's props from its source for the docs site: the Props
// type in the component's <script lang="ts">, its JSDoc comments and the
// defaults in `let { … }: Props = $props()`. It reads the code as written and
// doesn't type-check it, so a type shows as it is spelled in the component.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

export type Prop = {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  bindable?: boolean;
  doc?: string;
};
export type ComponentDoc = {
  name: string;
  group: string;
  props: Prop[];
  /** Types whose attributes the component passes on, e.g. HTMLButtonAttributes or HTMLAttributes<HTMLDivElement>. */
  rest: string[];
};

const instanceScript = (source: string) => {
  for (const match of source.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/g,
  )) {
    if (!/\bmodule\b/.test(match[1] ?? "")) return match[2] ?? "";
  }
  return "";
};

const docOf = (node: ts.Node) => {
  const tags = ts.getJSDocCommentsAndTags(node);
  const text = tags
    .map((tag) => ts.getTextOfJSDocComment(tag.comment) ?? "")
    .filter(Boolean)
    .join(" ");
  return text.replace(/\s+/g, " ").trim() || undefined;
};

const squash = (text: string) => text.replace(/\s+/g, " ").trim();

/** The props of one component, from its .svelte source. */
export function readProps(
  source: string,
): Omit<ComponentDoc, "name" | "group"> {
  const file = ts.createSourceFile(
    "component.ts",
    instanceScript(source),
    ts.ScriptTarget.Latest,
    true,
  );
  const local = new Map<
    string,
    ts.TypeAliasDeclaration | ts.InterfaceDeclaration
  >();
  let defaults: ts.ObjectBindingPattern | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      local.set(node.name.text, node);
    }
    if (
      ts.isVariableDeclaration(node) &&
      ts.isObjectBindingPattern(node.name) &&
      node.initializer &&
      ts.isCallExpression(node.initializer) &&
      node.initializer.expression.getText(file) === "$props"
    ) {
      defaults = node.name;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  const props = new Map<string, Prop>();
  const rest = new Set<string>();

  const member = (node: ts.TypeElement, optional: boolean) => {
    if (ts.isIndexSignatureDeclaration(node)) {
      const key = node.parameters[0]?.type?.getText(file) ?? "";
      if (key.includes("data-")) rest.add("data-* attributes");
      return;
    }
    if (
      !node.name ||
      !(ts.isPropertySignature(node) || ts.isMethodSignature(node))
    )
      return;
    const name = node.name.getText(file).replace(/^["']|["']$/g, "");
    const type = ts.isPropertySignature(node)
      ? squash(node.type?.getText(file) ?? "unknown")
      : squash(
          `(${node.parameters.map((p) => p.getText(file)).join(", ")}) => ${node.type?.getText(file) ?? "void"}`,
        );
    if (type === "never") return;
    const prop: Prop = {
      name,
      type,
      required: !node.questionToken && !optional,
      doc: docOf(node),
    };
    const seen = props.get(name);
    if (!seen) props.set(name, prop);
    else {
      // The same prop in two branches of a union: a type each, never required.
      if (!seen.type.split(" | ").includes(type))
        seen.type = `${seen.type} | ${type}`;
      seen.required = false;
      seen.doc ??= prop.doc;
    }
  };

  const walk = (
    node: ts.TypeNode | undefined,
    optional: boolean,
    skip = new Set<string>(),
  ) => {
    if (!node) return;
    if (ts.isParenthesizedTypeNode(node))
      return walk(node.type, optional, skip);
    if (ts.isIntersectionTypeNode(node))
      return node.types.forEach((t) => walk(t, optional, skip));
    if (ts.isUnionTypeNode(node))
      return node.types.forEach((t) => walk(t, true, skip));
    if (ts.isTypeLiteralNode(node))
      return node.members.forEach(
        (m) => !skip.has(m.name?.getText(file) ?? "") && member(m, optional),
      );
    if (ts.isTypeReferenceNode(node)) {
      const name = node.typeName.getText(file);
      if ((name === "Omit" || name === "Pick") && node.typeArguments?.[0]) {
        // Omit<HTMLButtonAttributes, "children">: the attributes still pass on.
        return walk(node.typeArguments[0], optional, skip);
      }
      const decl = local.get(name);
      if (decl && ts.isTypeAliasDeclaration(decl))
        return walk(decl.type, optional, skip);
      if (decl) return declaration(decl, optional);
      rest.add(squash(node.getText(file)));
    }
  };

  const declaration = (decl: ts.InterfaceDeclaration, optional: boolean) => {
    for (const clause of decl.heritageClauses ?? [])
      for (const type of clause.types) {
        const name = type.expression.getText(file);
        const [first] = type.typeArguments ?? [];
        // extends Omit<HTMLAttributes<HTMLDivElement>, "title">: still passed on.
        if ((name === "Omit" || name === "Pick") && first) {
          walk(first, optional);
          continue;
        }
        const found = local.get(name);
        if (found && ts.isInterfaceDeclaration(found))
          declaration(found, optional);
        else if (found) walk(found.type, optional);
        else rest.add(squash(type.getText(file)));
      }
    decl.members.forEach((m) => member(m, optional));
  };

  const root = local.get("Props");
  if (root && ts.isInterfaceDeclaration(root)) declaration(root, false);
  else if (root) walk(root.type, false);

  for (const element of defaults?.elements ?? []) {
    const key = (element.propertyName ?? element.name).getText(file);
    const prop = props.get(key);
    if (!prop || !element.initializer) continue;
    let value: ts.Expression | undefined = element.initializer;
    if (
      ts.isCallExpression(value) &&
      value.expression.getText(file) === "$bindable"
    ) {
      prop.bindable = true;
      value = value.arguments[0];
    }
    if (value) prop.default = squash(value.getText(file));
  }

  return { props: [...props.values()], rest: [...rest] };
}

/** Every component the groups in src/ export, with its props. */
export function readAll(src: string): ComponentDoc[] {
  const docs: ComponentDoc[] = [];
  for (const group of readdirSync(src)) {
    let index: string;
    try {
      index = readFileSync(join(src, group, "index.ts"), "utf8");
    } catch {
      continue;
    }
    for (const match of index.matchAll(
      /default as (\w+)[^}]*\}\s*from\s*"\.\/([\w.]+\.svelte)"/g,
    )) {
      const source = readFileSync(join(src, group, match[2]!), "utf8");
      docs.push({ name: match[1]!, group, ...readProps(source) });
    }
  }
  return docs;
}

/** Files readAll reads, so the dev server can reload when one changes. */
export const sources = (src: string) =>
  readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter(
      (file) => /\.svelte$|index\.ts$/.test(file) && !file.includes("fixtures"),
    )
    .map((file) => join(src, file));
