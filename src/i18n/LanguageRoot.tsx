import { Fragment, useEffect, type ReactNode } from "react";
import {
  settleLanguage,
  useRequestedLanguage,
  useSettledLanguage,
} from "./language";

type Props = {
  /** The game on screen, whose language wins over the browser's. */
  gameId: string | undefined;
  children: ReactNode;
};

/**
 * Loads the language to show and remounts the app when it changes. Texts are
 * read with plain calls rather than hooks, and React Compiler caches those for
 * the life of a component, so a new language needs new components.
 */
export function LanguageRoot({ gameId, children }: Props) {
  const requested = useRequestedLanguage(gameId);
  const settled = useSettledLanguage();

  useEffect(() => {
    void settleLanguage(requested);
  }, [requested]);

  if (!settled) return null;
  return <Fragment key={settled}>{children}</Fragment>;
}
