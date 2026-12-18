/** A narrated lesson video served from /lesson-videos/ (D-099). */
export interface LessonVideoSource {
  /** Path of the MP4 file under the frontend's public folder. */
  src: string;
  /** Still frame shown before playback starts. */
  poster: string;
  /** BCP 47 tag of the narration and burnt-in subtitles. */
  lang: string;
  /** Length shown next to the title, in minutes and seconds. */
  duration: string;
}

const VIDEOS: Record<number, LessonVideoSource> = {
  // SD 1, How a Request Travels
  28: {
    src: "/lesson-videos/sd1-how-a-request-travels.vi.mp4",
    poster: "/lesson-videos/sd1-how-a-request-travels.webp",
    lang: "vi",
    duration: "3:58",
  },
  // SD 2, Scaling Out and Load Balancing
  29: {
    src: "/lesson-videos/sd2-scaling-out-and-load-balancing.vi.mp4",
    poster: "/lesson-videos/sd2-scaling-out-and-load-balancing.webp",
    lang: "vi",
    duration: "2:51",
  },
};

export function lessonVideoFor(level: number): LessonVideoSource | undefined {
  return VIDEOS[level];
}

export function lessonVideoLevels(): number[] {
  return Object.keys(VIDEOS).map(Number);
}
