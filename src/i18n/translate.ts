import { Fragment, createElement, type ReactNode } from "react";

/** Russian needs one form for 1, one for 2-4 and one for 5 and up. */
type PluralForms = readonly [one: string, few: string, many: string];

/** Translations keyed by the English text; a plural is keyed by its English plural. */
export type Messages = Record<string, string | PluralForms>;

/**
 * English text waiting for its translation. It isn't a string to the type
 * checker, so showing one without passing it through `t` is a type error.
 */
export type Message = { readonly untranslated: never };

type Values = Record<string, string | number | null | undefined>;

const CONTEXT_SEPARATOR = "||";
const PLACEHOLDER = /\{(\w+)\}/g;

let messages: Messages = {};
let locale: string | undefined;

export function setMessages(next: Messages, nextLocale: string | undefined) {
  messages = next;
  locale = nextLocale;
}

/** Locale for dates, numbers and sorting: the browser's own while the site is English. */
export const getLocale = () => locale;

function withoutContext(text: string) {
  const end = text.indexOf(CONTEXT_SEPARATOR);
  return end === -1 ? text : text.slice(0, end);
}

function interpolate(template: string, values?: Values) {
  if (!values) return template;
  return template.replace(PLACEHOLDER, (match, name: string) =>
    name in values ? String(values[name] ?? "") : match,
  );
}

function lookUp(message: string | Message) {
  const text = message as string;
  const translated = messages[text];
  return typeof translated === "string" ? translated : withoutContext(text);
}

/**
 * The text in the active language, or the English itself when untranslated.
 * Call it while rendering: at module level it would run before a language is
 * chosen, so mark constants with `msg` there and translate them where they show.
 *
 * English words that need different translations take a context after "||",
 * which never shows: `t("Open||adjective")`.
 */
export function t(text: string | Message, values?: Values): string {
  return interpolate(lookUp(text), values);
}

/** Marks English text for translation without translating it yet. */
export const msg = (text: string) => text as unknown as Message;

/** The English of a message, for matching and searching rather than showing. */
export const englishText = (message: Message) =>
  withoutContext(message as unknown as string);

/** A counted phrase: `tn(3, "{count} game", "{count} games")`. */
export function tn(
  count: number,
  one: string,
  other: string,
  values?: Values,
): string {
  const all = { count: count.toLocaleString(locale), ...values };
  const forms = messages[other];
  if (!Array.isArray(forms)) {
    return interpolate(withoutContext(count === 1 ? one : other), all);
  }
  const [oneForm, fewForm, manyForm] = forms as unknown as PluralForms;
  const category = new Intl.PluralRules(locale).select(count);
  if (category === "one") return interpolate(oneForm, all);
  /* Fractions ("other") read like 2-4: "1,5 очка". */
  if (category === "many") return interpolate(manyForm, all);
  return interpolate(fewForm, all);
}

/** `t` for sentences with elements inside: `tx("Read {link}", { link: <a/> })`. */
export function tx(
  text: string | Message,
  nodes: Record<string, ReactNode>,
): ReactNode {
  return lookUp(text)
    .split(/(\{\w+\})/)
    .map((part, index) => {
      const name = /^\{(\w+)\}$/.exec(part)?.[1];
      const node = name !== undefined && name in nodes ? nodes[name] : part;
      return createElement(Fragment, { key: index }, node);
    });
}
