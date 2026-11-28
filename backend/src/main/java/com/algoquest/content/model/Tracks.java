package com.algoquest.content.model;

import java.util.Set;

/** The learning tracks (D-088) and the rules that belong to a track, not to a level number. */
public final class Tracks {

  public static final String ALGORITHMS = "algorithms";
  public static final String SYSTEM_DESIGN = "system-design";

  private static final Set<String> KNOWN = Set.of(ALGORITHMS, SYSTEM_DESIGN);

  private Tracks() {}

  public static boolean known(String track) {
    return track != null && KNOWN.contains(track);
  }

  /** System Design has no level-up tests (D-092). */
  public static boolean hasLevelTests(String track) {
    return !SYSTEM_DESIGN.equals(track);
  }
}
