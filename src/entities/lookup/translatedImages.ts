let language = "en";
let translated: ReadonlySet<string> = new Set();

/** Names the images redrawn with translated words, by CDN path, e.g. "/tokens/token_speaker.png". */
export function setTranslatedImages(
  nextLanguage: string,
  paths: readonly string[],
) {
  language = nextLanguage;
  translated = new Set(paths);
}

/** The path of an image's version in the active language, or its own when there is none. */
export function getTranslatedImagePath(path: string): string {
  if (!translated.has(path)) return path;
  const fileStart = path.lastIndexOf("/") + 1;
  return `${path.slice(0, fileStart)}${language}/${path.slice(fileStart)}`;
}
