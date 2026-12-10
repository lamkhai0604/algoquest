import { useEffect, useState } from "react";
import { Button, Card } from "../components";
import { useLocale } from "../i18n";
import { labText, systemDesignLabFor } from "./systemDesignLabs";
import styles from "./SystemDesignLab.module.css";

const copy = {
  kicker: ["System Design Lab", "Lab System Design"],
  playback: ["Simulation controls", "Điều khiển mô phỏng"],
  scenarios: ["Compare scenarios", "So sánh hai kịch bản"],
  play: ["Play", "Chạy"],
  replay: ["Replay", "Chạy lại"],
  pause: ["Pause", "Tạm dừng"],
  back: ["Previous step", "Bước trước"],
  next: ["Next step", "Bước tiếp"],
  reset: ["Reset", "Đặt lại"],
  step: ["Step", "Bước"],
} as const;

const routes = {
  a: "M 118,220 H 219 L 278,174 H 356",
  b: "M 602,220 H 501 L 442,174 H 364",
  returnA: "M 356,174 H 278 L 219,220 H 118",
  returnB: "M 364,174 H 442 L 501,220 H 602",
} as const;

type Path = keyof typeof routes;

export function SystemDesignLab({ level }: { level: number }) {
  const scene = systemDesignLabFor(level);
  const locale = useLocale();
  const [variant, setVariant] = useState<0 | 1>(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const frames = scene?.frames[variant];
  const last = (frames?.length ?? 1) - 1;
  const frame = frames?.[index];

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 >= last) setPlaying(false);
    }, 1500);
    return () => window.clearTimeout(id);
  }, [playing, index, last]);

  if (!scene || !frame) return null;
  const t = (value: Parameters<typeof labText>[1]) => labText(locale, value);
  const [route, amount, left, right, explanation] = frame;
  const paths: readonly Path[] =
    route === "both" ? ["a", "b"] : route === "none" ? [] : [route];
  const play = () => {
    if (playing) {
      setPlaying(false);
    } else {
      if (index === last) setIndex(0);
      setPlaying(true);
    }
  };
  const go = (next: number) => {
    setPlaying(false);
    setIndex(next);
  };

  return (
    <Card heading={t(scene.title)}>
      <div className={styles.lab}>
        <p className={styles.kicker}>{t(copy.kicker)}</p>
        <div
          className={styles.controls}
          role="group"
          aria-label={t(copy.scenarios)}
        >
          {scene.variants.map((name, choice) => (
            <Button
              key={choice}
              variant={choice === variant ? "primary" : "secondary"}
              aria-pressed={choice === variant}
              onClick={() => {
                setVariant(choice === 0 ? 0 : 1);
                go(0);
              }}
            >
              {t(name)}
            </Button>
          ))}
        </div>

        <div className={styles.scene}>
          <svg
            className={styles.graph}
            viewBox="0 0 720 290"
            aria-hidden="true"
            focusable="false"
          >
            <path
              className={styles.grid}
              d="M26 230 360 60l334 170M26 266 360 96l334 170M99 288 360 154l261 134M225 288l135-69 135 69M36 188l191 97m-104-141 221 113m253-113L376 257m308-69-191 97"
            />
            <path
              className={styles.shadow}
              d="m252 164 108-56 108 56-108 56z"
            />
            <path
              className={styles.front}
              d="m252 150 108 56 108-56v17l-108 56-108-56z"
            />
            <path
              className={styles.platform}
              d="m252 150 108-56 108 56-108 56z"
            />
            <path
              className={styles.platformTop}
              d="m279 146 81-42 81 42-81 42z"
            />
            <path className={styles.laneA} d={routes.a} />
            <path className={styles.laneB} d={routes.b} />
            <circle cx="118" cy="220" r="9" className={styles.leftNode} />
            <circle cx="602" cy="220" r="9" className={styles.rightNode} />
            {Array.from({ length: amount }, (_, item) => (
              <g
                key={item}
                transform={
                  "translate(" +
                  (360 + (item - (amount - 1) / 2) * 42) +
                  " " +
                  (129 - Math.abs(item - (amount - 1) / 2) * 3) +
                  ")"
                }
              >
                <path
                  className={styles.boxFront}
                  d="m-18 0 18 9 18-9v22L0 31l-18-9z"
                />
                <path className={styles.boxSide} d="M0 9 18 0v22L0 31z" />
                <path className={styles.boxTop} d="m-18 0 18-9 18 9-18 9z" />
              </g>
            ))}
            {level === 31 && index === 2 && (
              <g key={variant} className={styles.movingBox}>
                <path
                  className={styles.boxFront}
                  d="m-18 0 18 9 18-9v22L0 31l-18-9z"
                />
                <path className={styles.boxSide} d="M0 9 18 0v22L0 31z" />
                <path className={styles.boxTop} d="m-18 0 18-9 18 9-18 9z" />
                <animateMotion
                  dur="1.15s"
                  fill="freeze"
                  path="M360 129 L278 145 L219 190 H118"
                />
              </g>
            )}
            {paths.map((path) => (
              <g key={variant + ":" + index + ":" + path}>
                <path className={styles.activeRoute} d={routes[path]} />
                <circle className={styles.pulse} r="7">
                  <animateMotion
                    dur="900ms"
                    fill="freeze"
                    path={routes[path]}
                  />
                </circle>
              </g>
            ))}
          </svg>
          <dl className={styles.readouts}>
            <div>
              <dt>{t(scene.clients[0])}</dt>
              <dd>{t(left)}</dd>
            </div>
            <div>
              <dt>{t(scene.hub)}</dt>
              <dd>{amount}</dd>
            </div>
            <div>
              <dt>{t(scene.clients[1])}</dt>
              <dd>{t(right)}</dd>
            </div>
          </dl>
        </div>

        <div role="status" className={styles.caption}>
          <strong>
            {t(copy.step)} {index + 1}/{last + 1}
          </strong>
          <p>{t(explanation)}</p>
        </div>
        <div
          className={styles.controls}
          role="group"
          aria-label={t(copy.playback)}
        >
          <Button onClick={play}>
            {t(playing ? copy.pause : index === last ? copy.replay : copy.play)}
          </Button>
          <Button
            variant="secondary"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            {t(copy.back)}
          </Button>
          <Button
            variant="secondary"
            disabled={index === last}
            onClick={() => go(index + 1)}
          >
            {t(copy.next)}
          </Button>
          <Button variant="secondary" onClick={() => go(0)}>
            {t(copy.reset)}
          </Button>
        </div>
      </div>
    </Card>
  );
}
