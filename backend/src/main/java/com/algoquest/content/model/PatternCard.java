package com.algoquest.content.model;

import java.util.List;
import java.util.Set;

/**
 * The short card shown above a pattern lesson and in the pattern catalog (D-098): what the pattern
 * is for, when to use it and when to skip it. {@code sources} lists ids of the source ledger in the
 * design patterns plan.
 */
public record PatternCard(
    String name,
    String category,
    String intent,
    List<String> alsoKnownAs,
    List<String> useWhen,
    List<String> skipWhen,
    JdkExample jdk,
    List<String> sources,
    List<Related> related) {

  public static final Set<String> CATEGORIES = Set.of("creational", "structural", "behavioral");

  /** A JDK class that shows the idea, with a note that says how close the match is. */
  public record JdkExample(String name, String note) {}

  /** A look-alike pattern and the one-sentence difference. */
  public record Related(String pattern, String difference) {}
}
