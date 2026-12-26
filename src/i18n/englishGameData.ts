const absent = Symbol("absent");
const englishFields = new Map<object, Record<string, unknown>>();

/** Keeps the English values of fields about to be translated. */
export function rememberEnglish<T extends object>(
  item: T,
  fields: readonly (keyof T)[],
) {
  const english = Object.fromEntries(
    fields.map((field) => [
      field,
      Object.hasOwn(item, field) ? item[field] : absent,
    ]),
  );
  englishFields.set(item, english);
}

function restore<T extends object>(
  item: T,
  fields: Record<string, unknown>,
): T {
  for (const [field, value] of Object.entries(fields)) {
    if (value === absent) Reflect.deleteProperty(item, field);
    else Reflect.set(item, field, value);
  }
  return item;
}

/** Puts every translated item back to English. */
export function forgetEnglish() {
  englishFields.forEach((english, item) => restore(item, english));
  englishFields.clear();
}

/**
 * A piece of game data with its English names and texts, for logic that reads
 * them and for finding things by either name.
 */
export function inEnglish<T extends object>(item: T): T {
  const english = englishFields.get(item);
  return english ? restore({ ...item }, english) : item;
}

export const isTranslated = (item: object) => englishFields.has(item);
