package com.algoquest.content.model;

import java.util.Set;

/** The learning tracks (D-088) and the rules that belong to a track, not to a level number. */
public final class Tracks {

  public static final String ALGORITHMS = "algorithms";
  public static final String SYSTEM_DESIGN = "system-design";
  public static final String OOP = "oop";
  public static final String PATTERNS = "patterns";

  private static final Set<String> KNOWN = Set.of(ALGORITHMS, SYSTEM_DESIGN, OOP, PATTERNS);

  private Tracks() {}

  public static boolean known(String track) {
    return track != null && KNOWN.contains(track);
  }

  /** Only the algorithm track has level-up tests (D-092, D-096, D-097). */
  public static boolean hasLevelTests(String track) {
    return !SYSTEM_DESIGN.equals(track) && !OOP.equals(track) && !PATTERNS.equals(track);
  }

  /**
   * The track whose last level must be finished before the first level of this track opens, or
   * null when the track has no such entry rule (D-097).
   */
  public static String entryTrack(String track) {
    return PATTERNS.equals(track) ? OOP : null;
  }
}
