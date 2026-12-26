import { Fragment, useEffect, type ReactNode } from "react";
import {
  settleLanguage,
  useFailedLanguage,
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
  const failed = useFailedLanguage();

  useEffect(() => {
    void settleLanguage(requested);
  }, [requested]);

  if (!settled) return null;
  return (
    <>
      {failed === requested && (
        <div
          role="alert"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            zIndex: 10000,
            background: "Canvas",
            color: "CanvasText",
            padding: 8,
          }}
        >
          Russian could not be loaded. Showing English.{" "}
          <button type="button" onClick={() => void settleLanguage(requested)}>
            Retry
          </button>
        </div>
      )}
      <Fragment key={settled}>{children}</Fragment>
    </>
  );
}
