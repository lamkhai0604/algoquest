import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "../i18n";
import { LessonVideo } from "./LessonVideo";
import { lessonVideoFor, lessonVideoLevels } from "./lessonVideos";

/** The files the frontend serves under /lesson-videos/. */
const FILES = new Set(
  Object.keys(import.meta.glob("../../public/lesson-videos/*.{mp4,webp}")).map(
    (path) => path.replace("../../public", ""),
  ),
);

afterEach(() => {
  cleanup();
  setLocale("en");
});

describe("lesson videos", () => {
  it("maps Levels 1 to 21, 23 to 26, every System Design lesson (SD 1 to SD 26, Levels 28 to 53), OOP 1 to OOP 16 (Levels 54 to 69) and every Design Patterns lesson (DP 1 to DP 9, Levels 78 to 86)", () => {
    expect(lessonVideoLevels()).toEqual([
      ...Array.from({ length: 21 }, (_, i) => 1 + i),
      23,
      24,
      25,
      26,
      ...Array.from({ length: 26 }, (_, i) => 28 + i),
      ...Array.from({ length: 16 }, (_, i) => 54 + i),
      ...Array.from({ length: 9 }, (_, i) => 78 + i),
    ]);
    expect(lessonVideoFor(22)).toBeUndefined();
    expect(lessonVideoFor(27)).toBeUndefined();
    expect(lessonVideoFor(70)).toBeUndefined();
    expect(lessonVideoFor(77)).toBeUndefined();
    expect(lessonVideoFor(87)).toBeUndefined();
  });

  it("every video and poster exists in public/lesson-videos", () => {
    for (const level of lessonVideoLevels()) {
      const video = lessonVideoFor(level)!;
      expect(FILES.has(video.src), video.src).toBe(true);
      expect(FILES.has(video.poster), video.poster).toBe(true);
    }
  });

  it("renders a player with the narration language and the voice credit", () => {
    const { container } = render(<LessonVideo level={28} />);
    const video = container.querySelector("video")!;
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("lang", "vi");
    expect(video).toHaveAttribute(
      "poster",
      "/lesson-videos/sd1-how-a-request-travels.webp",
    );
    expect(container.querySelector("source")).toHaveAttribute(
      "src",
      "/lesson-videos/sd1-how-a-request-travels.vi.mp4",
    );
    expect(screen.getByText(/Video lesson · 3:58/)).toBeInTheDocument();
    expect(screen.getByText(/ElevenLabs/)).toBeInTheDocument();
  });

  it("notes English subtitles on the algorithm videos and Vietnamese subtitles on SD videos", () => {
    render(<LessonVideo level={1} />);
    expect(
      screen.getByText(
        "Narrated in Vietnamese, with English subtitles. Voice: ElevenLabs.",
      ),
    ).toBeInTheDocument();
    cleanup();
    render(<LessonVideo level={15} />);
    expect(screen.getByText(/with English subtitles/)).toBeInTheDocument();
    cleanup();
    render(<LessonVideo level={28} />);
    expect(screen.getByText(/with Vietnamese subtitles/)).toBeInTheDocument();
  });

  it("renders the Vietnamese English-subtitle note", () => {
    setLocale("vi");
    render(<LessonVideo level={11} />);
    expect(screen.getByText(/có phụ đề tiếng Anh/)).toBeInTheDocument();
    expect(screen.getByText(/Video bài giảng · 3:08/)).toBeInTheDocument();
  });

  it("renders the Vietnamese labels", () => {
    setLocale("vi");
    render(<LessonVideo level={28} />);
    expect(screen.getByText(/Video bài giảng · 3:58/)).toBeInTheDocument();
  });

  it("renders the SD 2 video with its own length", () => {
    const { container } = render(<LessonVideo level={29} />);
    expect(container.querySelector("source")).toHaveAttribute(
      "src",
      "/lesson-videos/sd2-scaling-out-and-load-balancing.vi.mp4",
    );
    expect(screen.getByText(/Video lesson · 2:51/)).toBeInTheDocument();
  });

  it("renders nothing for a level without a video", () => {
    const { container } = render(<LessonVideo level={27} />);
    expect(container).toBeEmptyDOMElement();
  });
});
