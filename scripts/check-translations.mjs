/**
 * Compares the texts in the code with the Russian catalog.
 *
 * Fails on mistakes: a translation that loses or invents a placeholder, one no
 * text uses any more, and `t()` at module level, which runs before a language
 * is chosen. Texts without a translation show in English, so they are only
 * listed. Run it with `npm run check:i18n`.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const CATALOG = "src/i18n/messagesRu.ts";
/** The music video calls it `tr`, since its `t` is the song's time. */
const TRANSLATING = new Set(["t", "tr", "tn", "tx", "msg"]);
/** Dev tools and data stay in English. */
const SKIPPED = /src[\\/]entities[\\/]data[\\/]/;

function sourceFiles(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return sourceFiles(file);
    return /\.tsx?$/.test(file) && !SKIPPED.test(file) ? [file] : [];
  });
}

const parse = (file) =>
  ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );

/** Every text an argument can be, e.g. both sides of a conditional. */
function textsIn(node) {
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (ts.isParenthesizedExpression(node)) return textsIn(node.expression);
  if (ts.isConditionalExpression(node)) {
    return [...textsIn(node.whenTrue), ...textsIn(node.whenFalse)];
  }
  if (ts.isBinaryExpression(node)) {
    return [...textsIn(node.left), ...textsIn(node.right)];
  }
  return [];
}

/** The fixed end of a text put together in code, e.g. "||color". */
const suffixOf = (node) =>
  ts.isTemplateExpression(node) ? node.templateSpans.at(-1).literal.text : "";

const used = new Map();
const suffixes = new Set();
const mistakes = [];

function readCall(node, file, isInFunction) {
  const name = node.expression.text;
  const position = node.getSourceFile().getLineAndCharacterOfPosition(node.pos);
  const place = `${file.replaceAll("\\", "/")}:${position.line + 1}`;
  if (name !== "msg" && !isInFunction) {
    mistakes.push(`${place} calls ${name}() at module level; use msg()`);
  }
  const text = node.arguments[name === "tn" ? 2 : 0];
  if (!text) return;
  textsIn(text).forEach((key) => used.set(key, place));
  if (suffixOf(text)) suffixes.add(suffixOf(text));
}

function visit(node, file, isInFunction) {
  const isTranslation =
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    TRANSLATING.has(node.expression.text);
  if (isTranslation) readCall(node, file, isInFunction);
  const inside = isInFunction || ts.isFunctionLike(node);
  ts.forEachChild(node, (child) => visit(child, file, inside));
}

function readCatalog() {
  const catalog = new Map();
  const read = (node) => {
    if (!ts.isPropertyAssignment(node)) return ts.forEachChild(node, read);
    const { name, initializer } = node;
    const forms = ts.isArrayLiteralExpression(initializer)
      ? initializer.elements.map((element) => element.text)
      : [initializer.text];
    if (catalog.has(name.text)) mistakes.push(`Listed twice: ${name.text}`);
    catalog.set(name.text, forms);
  };
  read(parse(CATALOG));
  return catalog;
}

const placeholdersOf = (text) =>
  [...new Set(text.match(/\{\w+\}/g))].sort().join(" ");

const catalog = readCatalog();
sourceFiles("src")
  .filter((file) => path.normalize(file) !== path.normalize(CATALOG))
  .forEach((file) => visit(parse(file), file, false));

for (const [key, forms] of catalog) {
  const isUsed =
    used.has(key) || [...suffixes].some((suffix) => key.endsWith(suffix));
  if (!isUsed) mistakes.push(`No longer used: ${key}`);
  if (forms.some((form) => placeholdersOf(form) !== placeholdersOf(key))) {
    mistakes.push(`Placeholders differ: ${key}`);
  }
}

const missing = [...used].filter(([key]) => key.trim() && !catalog.has(key));
missing.forEach(([key, place]) => console.log(`Untranslated: ${place} ${key}`));
mistakes.forEach((mistake) => console.error(mistake));
console.log(
  `${used.size} texts, ${missing.length} without a translation, ${mistakes.length} mistakes`,
);
process.exitCode = mistakes.length > 0 ? 1 : 0;
