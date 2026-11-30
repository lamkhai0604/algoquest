import { Link } from "react-router";
import { useApiGet } from "../api/useApiGet";
import { Badge } from "../components";
import game from "../pages/Game.module.css";
import { useLocale, useTranslation } from "../i18n";
import type { PromptSummary } from "./types";

const NEEDED_PASSES = 3;

/** The track of a mock prompt: the letter after the level in its id, j (junior) or m (mid-level). */
function trackOf(id: string): "junior" | "mid" | null {
  const letter = id.split("-")[1]?.[0];
  return letter === "j" ? "junior" : letter === "m" ? "mid" : null;
}

/**
 * Readiness of the mock tracks (T-756): a prompt counts when the first graded answer met the pass
 * standard, and a track is ready at three such prompts.
 */
function Readiness({ prompts }: { prompts: PromptSummary[] }) {
  const { t } = useTranslation();
  const mocks = prompts.filter((p) => p.form === "mock");
  if (mocks.length === 0) return null;
  const tracks = [
    ["junior", t("design.trackJunior")],
    ["mid", t("design.trackMid")],
  ] as const;
  return (
    <div>
      <p className={game.note}>{t("design.readinessNote")}</p>
      <ul className={game.levelList}>
        {tracks.map(([track, label]) => {
          const passes = mocks.filter(
            (p) => trackOf(p.id) === track && p.passedFirstTry === true,
          ).length;
          const ready = passes >= NEEDED_PASSES;
          return (
            <li key={track}>
              <span className={game.rowTitle}>{label}</span>{" "}
              <Badge tone={ready ? "success" : "xp"}>
                {Math.min(passes, NEEDED_PASSES)}/{NEEDED_PASSES}{" "}
                {ready ? t("design.ready") : t("design.passesNeeded")}
              </Badge>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The level page's Design prompts section (D-085): shown only when the level has prompts. A failed
 * load hides the section; it is an optional pilot and must not block the level page.
 */
export function DesignPrompts({ level }: { level: number }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const list = useApiGet<PromptSummary[]>(
    `/api/v1/levels/${level}/designs?lang=${locale}`,
  );
  if (list.state.status !== "ready" || list.state.data.length === 0)
    return null;
  return (
    <section className={game.path} aria-labelledby="design-heading">
      <h2 className={game.sectionTitle} id="design-heading">
        {t("design.prompts")} <Badge tone="primary">{t("design.pilot")}</Badge>
      </h2>
      <p className={game.note}>{t("design.intro")}</p>
      <Readiness prompts={list.state.data} />
      <ul className={game.levelList}>
        {list.state.data.map((prompt) => (
          <li key={prompt.id}>
            <Link to={`/designs/${prompt.id}`} className={game.levelRow}>
              <span className={game.rowText}>
                <span className={game.rowTitle}>{prompt.title}</span>
              </span>
              <span className={game.rowMeta}>
                {prompt.bestScore === null ? (
                  <Badge>{t("design.notTried")}</Badge>
                ) : (
                  <Badge tone={prompt.bestScore >= 70 ? "success" : "xp"}>
                    {t("design.best")} {prompt.bestScore}/100
                  </Badge>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
