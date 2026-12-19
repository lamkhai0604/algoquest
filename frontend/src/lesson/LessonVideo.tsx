import { useTranslation } from "../i18n";
import styles from "./Lesson.module.css";
import { lessonVideoFor } from "./lessonVideos";

/** Narrated video at the top of the Understand step, when the level has one. */
export function LessonVideo({ level }: { level: number }) {
  const { t } = useTranslation();
  const video = lessonVideoFor(level);
  if (!video) return null;
  return (
    <figure className={styles.lessonVideo}>
      <figcaption className={styles.lessonVideoTitle}>
        {t("lessonMore.videoTitle")} · {video.duration}
      </figcaption>
      <video
        className={styles.lessonVideoPlayer}
        controls
        playsInline
        preload="metadata"
        poster={video.poster}
        lang={video.lang}
        aria-label={t("lessonMore.videoTitle")}
      >
        <source src={video.src} type="video/mp4" />
      </video>
      <p className={styles.lessonVideoNote}>
        {video.subtitles === "en"
          ? t("lessonMore.videoNoteEnSubs")
          : t("lessonMore.videoNote")}
      </p>
    </figure>
  );
}
