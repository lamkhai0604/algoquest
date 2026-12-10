import { useState } from "react";
import { Link } from "react-router";
import { useApiGet } from "../api/useApiGet";
import {
  BackButton,
  Badge,
  Button,
  ErrorState,
  LoadingState,
} from "../components";
import { useGame } from "../game/gameContext";
import { levelLabel } from "../game/levelLabel";
import { useTranslation } from "../i18n";
import { PatternCard } from "../lesson/PatternCard";
import type { PatternCard as PatternCardData } from "../lesson/types";
import catalog from "./PatternCatalog.module.css";
import styles from "./Pages.module.css";

interface Entry {
  level: number;
  card: PatternCardData;
}

const CATEGORIES = ["creational", "structural", "behavioral"] as const;
type Filter = "all" | (typeof CATEGORIES)[number];

/** Every pattern card in one place, filtered by category (D-098). */
export function PatternCatalogPage() {
  const { t, locale } = useTranslation();
  const { levels } = useGame();
  const [filter, setFilter] = useState<Filter>("all");
  const { state, reload } = useApiGet<Entry[]>(
    `/api/v1/pattern-cards?lang=${locale}`,
  );
  const open = new Set(
    levels.status === "ready"
      ? levels.data
          .filter((level) => level.available && level.state !== "LOCKED")
          .map((level) => level.number)
      : [],
  );

  return (
    <div className={styles.page}>
      <BackButton to="/" label={t("patternCard.back")} />
      <div>
        <h1 className={styles.title}>{t("patternCard.catalogTitle")}</h1>
        <p className={styles.lead}>{t("patternCard.catalogLead")}</p>
      </div>
      <div
        className={catalog.filters}
        role="group"
        aria-label={t("patternCard.filterLabel")}
      >
        {(["all", ...CATEGORIES] as const).map((value) => (
          <Button
            key={value}
            variant={filter === value ? "primary" : "secondary"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {t(`patternCard.${value}`)}
          </Button>
        ))}
      </div>
      {state.status === "loading" && (
        <LoadingState label={t("patternCard.loading")} />
      )}
      {state.status === "error" && (
        <ErrorState message={state.message} onRetry={reload} />
      )}
      {state.status === "ready" && (
        <CardList
          entries={state.data.filter(
            (entry) => filter === "all" || entry.card.category === filter,
          )}
          open={open}
        />
      )}
    </div>
  );
}

function CardList({ entries, open }: { entries: Entry[]; open: Set<number> }) {
  const { t } = useTranslation();
  if (entries.length === 0) return <p>{t("patternCard.empty")}</p>;
  return (
    <ul className={catalog.list}>
      {entries.map((entry) => (
        <li key={entry.level} className={catalog.item}>
          <PatternCard card={entry.card} />
          <div className={catalog.actions}>
            <Badge>{levelLabel(entry.level)}</Badge>
            {open.has(entry.level) ? (
              <Link to={`/levels/${entry.level}`}>{t("patternCard.open")}</Link>
            ) : (
              <Badge>{t("patternCard.locked")}</Badge>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
