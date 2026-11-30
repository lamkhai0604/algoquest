import { useTranslation } from "../i18n";
import styles from "./Lesson.module.css";
import type { Visual, VisualObject } from "./types";

/**
 * Objects and the reference variables that point at them (T-758). Each object
 * is a card with its class name and fields; each reference variable is a small
 * box on the left with an arrow to its object, or a dashed stub for `null`.
 * While a prediction is open, a hidden reference shows "?" and no arrow, and a
 * hidden field (named `id.field`) shows "?". The drawing is plain SVG with no
 * motion, so it also works when the browser asks for reduced motion.
 */

const REF_X = 4;
const REF_W = 104;
const REF_H = 32;
const REF_GAP = 14;
const CARD_X = 230;
const CARD_W = 270;
const HEAD_H = 30;
const ROW_H = 26;
const CARD_GAP = 16;
const PAD = 6;
const WIDTH = CARD_X + CARD_W + PAD;

export function ObjectDiagram({
  visual,
  hidden,
}: {
  visual: Visual;
  hidden: string[];
}) {
  const { t } = useTranslation();
  const objects = visual.objects ?? [];
  const refs = visual.refs ?? [];
  const cards = objects.reduce<
    { object: VisualObject; top: number; height: number }[]
  >((placed, object) => {
    const last = placed.at(-1);
    const top = last ? last.top + last.height + CARD_GAP : PAD;
    const height = HEAD_H + ROW_H * object.fields.length + 6;
    return [...placed, { object, top, height }];
  }, []);
  const lastCard = cards.at(-1);
  const cardsHeight = lastCard ? lastCard.top + lastCard.height + PAD : PAD * 2;
  const refsHeight = PAD + refs.length * (REF_H + REF_GAP) - REF_GAP + PAD;
  const height = Math.max(cardsHeight, refsHeight);
  const byId = new Map(cards.map((c) => [c.object.id, c]));
  const description = [
    ...objects.map(
      (object) =>
        `${object.type} ${object.id}: ` +
        object.fields
          .map(
            (f) =>
              `${f.name} ${hidden.includes(`${object.id}.${f.name}`) ? "?" : f.value}`,
          )
          .join(", "),
    ),
    ...refs.map((ref) =>
      hidden.includes(ref.name)
        ? `${ref.name} ?`
        : `${ref.name} ${ref.to ? `${t("walkthrough.pointsTo")} ${ref.to}` : "null"}`,
    ),
  ].join(". ");

  return (
    <div className={styles.objects}>
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-label={description}
        className={styles.objectsSvg}
      >
        <defs>
          <marker
            id="object-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" className={styles.objectArrowHead} />
          </marker>
        </defs>
        {cards.map(({ object, top: cardTop, height: cardHeight }) => (
          <g key={object.id} data-testid={`object-${object.id}`}>
            <rect
              x={CARD_X}
              y={cardTop}
              width={CARD_W}
              height={cardHeight}
              rx={8}
              className={styles.objectCard}
            />
            <text
              x={CARD_X + 12}
              y={cardTop + 20}
              className={styles.objectTitle}
            >
              {object.type} · {object.id}
            </text>
            {object.fields.map((field, i) => {
              const key = `${object.id}.${field.name}`;
              const rowTop = cardTop + HEAD_H + i * ROW_H;
              const changed = visual.changed === key;
              return (
                <g key={field.name}>
                  <rect
                    x={CARD_X + 4}
                    y={rowTop}
                    width={CARD_W - 8}
                    height={ROW_H - 2}
                    rx={4}
                    className={
                      changed ? styles.objectChanged : styles.objectRow
                    }
                  />
                  <text
                    x={CARD_X + 12}
                    y={rowTop + 17}
                    className={styles.objectField}
                  >
                    {field.name}
                  </text>
                  <text
                    x={CARD_X + CARD_W - 12}
                    y={rowTop + 17}
                    textAnchor="end"
                    className={styles.objectValue}
                  >
                    {hidden.includes(key) ? "?" : field.value}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
        {refs.map((ref, i) => {
          const refTop = PAD + i * (REF_H + REF_GAP);
          const midY = refTop + REF_H / 2;
          const target = ref.to ? byId.get(ref.to) : undefined;
          const masked = hidden.includes(ref.name);
          return (
            <g key={ref.name} data-testid={`ref-${ref.name}`}>
              <rect
                x={REF_X}
                y={refTop}
                width={REF_W}
                height={REF_H}
                rx={6}
                className={styles.objectRef}
              />
              <text
                x={REF_X + REF_W / 2}
                y={midY + 5}
                textAnchor="middle"
                className={styles.objectRefName}
              >
                {ref.name}
              </text>
              {masked ? (
                <text x={REF_X + REF_W + 18} y={midY + 5}>
                  ?
                </text>
              ) : target ? (
                <line
                  x1={REF_X + REF_W}
                  y1={midY}
                  x2={CARD_X - 2}
                  y2={target.top + HEAD_H / 2 + (i % 3) * 3}
                  className={styles.objectArrow}
                  markerEnd="url(#object-arrow)"
                />
              ) : (
                <>
                  <line
                    x1={REF_X + REF_W}
                    y1={midY}
                    x2={REF_X + REF_W + 40}
                    y2={midY}
                    className={styles.objectNullLine}
                  />
                  <text
                    x={REF_X + REF_W + 48}
                    y={midY + 5}
                    className={styles.objectNull}
                  >
                    null
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
