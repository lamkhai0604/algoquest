import { Badge } from "../components";
import { useTranslation } from "../i18n";
import type { PatternCard as PatternCardData } from "./types";
import styles from "./PatternCard.module.css";

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className={styles.block}>
      <h3 className={styles.label}>{title}</h3>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

/** A short summary of a design pattern: intent, when to use it, when to skip it (D-098). */
export function PatternCard({ card }: { card: PatternCardData }) {
  const { t } = useTranslation();
  return (
    <aside
      className={styles.card}
      aria-label={`${t("patternCard.title")}: ${card.name}`}
    >
      <header className={styles.header}>
        <h2 className={styles.name}>{card.name}</h2>
        <Badge tone="primary">{t(`patternCard.${card.category}`)}</Badge>
      </header>
      <p className={styles.intent}>{card.intent}</p>
      {card.alsoKnownAs.length > 0 && (
        <p className={styles.muted}>
          {t("patternCard.alsoKnownAs")}: {card.alsoKnownAs.join(", ")}
        </p>
      )}
      <div className={styles.columns}>
        <List title={t("patternCard.useWhen")} items={card.useWhen} />
        <List title={t("patternCard.skipWhen")} items={card.skipWhen} />
      </div>
      <section className={styles.block}>
        <h3 className={styles.label}>{t("patternCard.jdk")}</h3>
        <p className={styles.text}>
          <code>{card.jdk.name}</code> — {card.jdk.note}
        </p>
      </section>
      {card.related.length > 0 && (
        <section className={styles.block}>
          <h3 className={styles.label}>{t("patternCard.related")}</h3>
          <ul className={styles.list}>
            {card.related.map((item) => (
              <li key={item.pattern}>
                <strong>{item.pattern}</strong>: {item.difference}
              </li>
            ))}
          </ul>
        </section>
      )}
      {card.sources.length > 0 && (
        <p className={styles.muted}>
          {t("patternCard.sources")}: {card.sources.join(", ")}
        </p>
      )}
    </aside>
  );
}
