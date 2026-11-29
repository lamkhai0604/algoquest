package com.algoquest.content.model;

import java.util.List;

/**
 * A design prompt (D-085): the learner writes a design under the prompt's headings, and the AI
 * grades it with the five-category rubric of the System Design syllabus. {@code form} chooses the
 * headings: {@code scaffold} (the default) gives the four headings of early prompts; {@code
 * routine} gives the eight steps of the full design interview routine taught in Level 42 (T-699).
 * {@code criteria} lists the task-specific points for each category; {@code fullMarkDesigns}
 * describes at least two different designs that earn full marks, so the grader does not reward one
 * shape only. Neither is sent to the learner. The {@code reference} design is shown only after a
 * graded answer. The {@code mock} form (T-752) has no headings: one free-text answer written under
 * the 45-minute clock of a mock interview.
 */
public record DesignPrompt(
    String id,
    int level,
    String title,
    String prompt,
    List<String> facts,
    List<String> scope,
    Criteria criteria,
    List<String> fullMarkDesigns,
    Reference reference,
    String form) {

  public static final String SCAFFOLD = "scaffold";
  public static final String ROUTINE = "routine";
  public static final String MOCK = "mock";

  /** The single free-text answer of a timed mock interview (T-752). */
  public static final List<String> MOCK_SECTIONS = List.of("answer");

  /** The longest text of one heading, and of the single answer of a mock. */
  public static final int MAX_SECTION = 2000;

  public static final int MAX_MOCK_ANSWER = 12000;

  /** The four headings of early design prompts, in order. */
  public static final List<String> SCAFFOLD_SECTIONS =
      List.of("requirements", "estimate", "components", "failure");

  /** The eight steps of the full routine (Level 42), in order. */
  public static final List<String> ROUTINE_SECTIONS =
      List.of(
          "requirements", "estimate", "api", "data", "design", "deepdive", "failures", "summary");

  /** The prompt's form, {@code scaffold} when none is given. */
  public String formOrDefault() {
    return form == null ? SCAFFOLD : form;
  }

  /** The answer headings for this prompt, in order. */
  public List<String> sections() {
    if (MOCK.equals(form)) {
      return MOCK_SECTIONS;
    }
    return ROUTINE.equals(form) ? ROUTINE_SECTIONS : SCAFFOLD_SECTIONS;
  }

  /** The longest allowed text for one heading of this prompt. */
  public int maxSection() {
    return MOCK.equals(form) ? MAX_MOCK_ANSWER : MAX_SECTION;
  }

  /** Task-specific points for each rubric category. */
  public record Criteria(
      List<String> requirements,
      List<String> estimation,
      List<String> design,
      List<String> data,
      List<String> tradeoffs) {}

  /** One possible design, with the assumptions it makes and the alternatives it rejected. */
  public record Reference(List<String> assumptions, String design, List<String> alternatives) {}
}
