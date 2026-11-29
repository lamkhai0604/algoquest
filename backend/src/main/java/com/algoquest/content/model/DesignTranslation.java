package com.algoquest.content.model;

import java.util.List;

/**
 * Public learner-facing strings of a design prompt. Grading criteria and full-mark designs stay in
 * English and are never translated; the reference design is shown to the learner after a graded
 * answer, so it is translated here.
 */
public record DesignTranslation(
    String id,
    String title,
    String prompt,
    List<String> facts,
    List<String> scope,
    DesignPrompt.Reference reference) {}
