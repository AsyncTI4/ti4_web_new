import { inEnglish } from "@/i18n/englishGameData";

/**
 * Lowercase, accent-free, punctuation as spaces: "N'orr" reads as "n orr".
 * Stripping accents also folds "ё" and "й" into the "е" and "и" people type.
 */
export function normalizeSearchText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9а-я]+/g, " ")
    .trim();
}

type Named = { name?: string | null; shortName?: string | null };

/** Every name an item goes by: in the active language and in English. */
export function namesOf(item: Named) {
  const english = inEnglish(item);
  return [item.name, item.shortName, english.name, english.shortName];
}

export function toTerms(values: (string | null | undefined)[]) {
  const terms = values
    .filter((value): value is string => !!value)
    .map(normalizeSearchText)
    .filter(Boolean);
  return [...new Set(terms)];
}
