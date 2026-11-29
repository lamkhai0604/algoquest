package com.algoquest.content.model;

import java.util.List;

/**
 * Public learner-facing strings of a Pattern Recognition challenge. Labels, complexities and the
 * set and order of approaches always come from the canonical English challenge.
 */
public record PatternTranslation(
    String id,
    String title,
    String statement,
    List<String> examples,
    List<String> constraints,
    List<ApproachText> approaches) {

  /** The translated words of one approach, matched to the canonical approach by {@code id}. */
  public record ApproachText(String id, String name, String hint, String why) {}
}
