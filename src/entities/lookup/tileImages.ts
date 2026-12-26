import { cdnImage } from "@/entities/data/cdnImage";

let folder = "/tiles";
let translated: ReadonlySet<string> = new Set();

/** Names the tiles drawn with translated planet names, by file name without extension. */
export function setTranslatedTiles(language: string, tiles: readonly string[]) {
  folder = `/tiles/${language}`;
  translated = new Set(tiles);
}

/** A system tile's art, with its names in the active language when drawn. */
export function getTileImage(imagePath: string): string {
  const name = imagePath.replace(/\.\w+$/, "");
  return cdnImage(`${translated.has(name) ? folder : "/tiles"}/${imagePath}`);
}
