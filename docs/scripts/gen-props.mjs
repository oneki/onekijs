#!/usr/bin/env node
/**
 * Generates the tables of props of the documentation from the TypeScript types of the packages, and their
 * TSDoc comments. A table is written in the Markdown page between two markers:
 *
 *   <!-- props:start ButtonProps -->
 *   (generated table)
 *   <!-- props:end -->
 *
 * Options of the start marker (after the type name):
 *   exclude=a,b,c   props not listed
 *   only=a,b,c      only these props, in this order
 *
 * The description of a prop is its TSDoc comment, its default value the `@defaultValue` tag (or `@default`).
 * Props declared outside of the Oneki packages (e.g. the attributes of a <button>) are summarized in one line.
 *
 *   node scripts/gen-props.mjs                 updates every page of docs/ and ui/
 *   node scripts/gen-props.mjs ui/a.md ...     updates only these pages
 *   node scripts/gen-props.mjs --check         fails if a table is not up to date (for the CI)
 */
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { docsDir } from '../plugins/playground-esbuild.mjs';

const repoDir = path.resolve(docsDir, '..');
// The TypeScript of the repository: the one used to build the packages
const ts = createRequire(path.join(repoDir, 'package.json'))('typescript');
const check = process.argv.includes('--check');

const entries = {
  ui: path.join(repoDir, 'packages/onekijs-ui/src/index.ts'),
  framework: path.join(repoDir, 'packages/onekijs-framework/src/index.ts'),
};

const configFile = ts.readConfigFile(path.join(repoDir, 'packages/onekijs-ui/tsconfig.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.join(repoDir, 'packages/onekijs-ui'));
// onekijs-ui imports onekijs-framework: read its sources, not its build (which can be older than the comments)
const program = ts.createProgram(Object.values(entries), {
  ...parsed.options,
  noEmit: true,
  paths: { 'onekijs-framework': [entries.framework] },
});
const checker = program.getTypeChecker();

const exportsOf = (file) => {
  const source = program.getSourceFile(file);
  const symbol = source && checker.getSymbolAtLocation(source);
  return symbol ? checker.getExportsOfModule(symbol) : [];
};
const exported = new Map();
for (const file of [entries.ui, entries.framework]) {
  for (const symbol of exportsOf(file)) {
    if (!exported.has(symbol.name)) {
      exported.set(symbol.name, symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
    }
  }
}

const isOneki = (declaration) => {
  const file = fs.realpathSync(declaration.getSourceFile().fileName);
  return file.startsWith(path.join(repoDir, 'packages'));
};

const escape = (text) => text.replace(/\|/g, '\\|').replace(/\r?\n\s*/g, ' ').trim();

const typeText = (symbol, declaration) => {
  if (declaration && declaration.type) return declaration.getSourceFile() && declaration.type.getText();
  if (declaration && ts.isMethodSignature(declaration)) {
    const params = declaration.parameters.map((p) => p.getText()).join(', ');
    return `(${params}) => ${declaration.type ? declaration.type.getText() : 'void'}`;
  }
  return checker.typeToString(checker.getTypeOfSymbolAtLocation(symbol, declaration));
};

const uiDir = path.join(repoDir, 'packages/onekijs-ui');

/**
 * The declaration that documents a prop. A prop declared by several types (e.g. FieldLayoutProps & FormFieldProps)
 * would get the comments of all of them: the first documented declaration of onekijs-ui wins, then the framework.
 */
const documentedDeclaration = (symbol) => {
  const declarations = (symbol.declarations ?? []).filter(isOneki);
  const documented = declarations.filter((d) => ts.getJSDocCommentsAndTags(d).length > 0);
  const inUi = documented.filter((d) => fs.realpathSync(d.getSourceFile().fileName).startsWith(uiDir));
  return inUi[0] ?? documented[0] ?? declarations[0];
};

const docOf = (declaration) => {
  const own = declaration && declaration.name ? checker.getSymbolAtLocation(declaration.name) : undefined;
  return own ? ts.displayPartsToString(own.getDocumentationComment(checker)) : '';
};

const tag = (declaration, ...names) => {
  if (!declaration) return undefined;
  const found = ts.getJSDocTags(declaration).find((t) => names.includes(t.tagName.text));
  if (!found) return undefined;
  return (typeof found.comment === 'string' ? found.comment : ts.getTextOfJSDocComment(found.comment) ?? '').trim();
};

/** Props of a type: the properties of an interface, of an intersection, or of the members of a union */
const propsOf = (type) => {
  const types = type.isUnion() ? type.types : [type];
  const props = new Map();
  for (const t of types) {
    for (const p of checker.getPropertiesOfType(t)) if (!props.has(p.name)) props.set(p.name, p);
  }
  return [...props.values()];
};

/** Name of the external types the props come from (e.g. ButtonHTMLAttributes) */
const externalSources = (props) => {
  const names = new Set();
  for (const p of props) {
    const declaration = p.declarations?.[0];
    if (!declaration || isOneki(declaration)) continue;
    const parent = declaration.parent;
    if (parent && (ts.isInterfaceDeclaration(parent) || ts.isTypeAliasDeclaration(parent))) names.add(parent.name.text);
  }
  return [...names];
};

const renderTable = (typeName, options) => {
  const symbol = exported.get(typeName);
  if (!symbol) throw new Error(`${typeName} is not exported by onekijs-ui or onekijs-framework`);
  const type = checker.getDeclaredTypeOfSymbol(symbol);
  const all = propsOf(type);
  const own = all.filter((p) => p.declarations?.some(isOneki));
  let props = own.filter((p) => !options.exclude.includes(p.name));
  if (options.only.length > 0) props = options.only.map((name) => own.find((p) => p.name === name)).filter(Boolean);
  else props.sort((a, b) => a.name.localeCompare(b.name));

  const rows = props.map((p) => {
    const declaration = documentedDeclaration(p) ?? p.valueDeclaration ?? p.declarations?.[0];
    const optional = (p.flags & ts.SymbolFlags.Optional) !== 0;
    let description = escape(docOf(declaration));
    const deprecated = tag(declaration, 'deprecated');
    if (deprecated !== undefined) description = `**Deprecated.** ${escape(deprecated)} ${description}`.trim();
    if (!optional) description = `**Required.** ${description}`.trim();
    const defaultValue = tag(declaration, 'defaultValue', 'default');
    return `| \`${p.name}\` | \`${escape(typeText(p, declaration))}\` | ${defaultValue ? `\`${escape(defaultValue)}\`` : ''} | ${description} |`;
  });
  const lines = ['| Prop | Type | Default | Description |', '| ---- | ---- | ------- | ----------- |', ...rows];
  const external = externalSources(all.filter((p) => !options.exclude.includes(p.name)));
  if (external.length > 0 && options.only.length === 0) {
    // The first one is the most specific (e.g. ButtonHTMLAttributes, before HTMLAttributes, AriaAttributes, ...)
    lines.push('', `Also accepts the attributes of the native element (\`${external[0]}\`).`);
  }
  return lines.join('\n');
};

const MARKER = /<!-- props:start ([\w.]+)((?: [\w-]+=[^\s]+)*) -->\n[\s\S]*?<!-- props:end -->/g;

const collect = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? collect(p) : /\.mdx?$/.test(d.name) ? [p] : [];
  });

let outdated = 0;
let errors = 0;
const targets = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const files =
  targets.length > 0
    ? targets.map((t) => path.resolve(t))
    : [...collect(path.join(docsDir, 'docs')), ...collect(path.join(docsDir, 'ui'))];
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const updated = content.replace(MARKER, (block, typeName, rawOptions) => {
    const options = { exclude: [], only: [] };
    for (const [, key, value] of rawOptions.matchAll(/ ([\w-]+)=([^\s]+)/g)) options[key] = value.split(',');
    try {
      return `<!-- props:start ${typeName}${rawOptions} -->\n${renderTable(typeName, options)}\n<!-- props:end -->`;
    } catch (e) {
      errors++;
      console.error(`${path.relative(docsDir, file)}: ${e.message}`);
      return block;
    }
  });
  if (updated !== content) {
    outdated++;
    if (check) console.error(`${path.relative(docsDir, file)}: the table of props is not up to date`);
    else {
      fs.writeFileSync(file, updated);
      console.log(`updated ${path.relative(docsDir, file)}`);
    }
  }
}
if (errors > 0 || (check && outdated > 0)) process.exit(1);
