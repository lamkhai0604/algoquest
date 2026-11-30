package com.algoquest.design;

import com.algoquest.content.ContentCatalog;
import com.algoquest.content.model.DesignPrompt;
import com.algoquest.content.model.DesignTranslation;
import com.algoquest.content.model.LevelContent;
import com.algoquest.game.GameService;
import com.algoquest.grading.DesignAnswer;
import com.algoquest.grading.DesignGrader;
import com.algoquest.grading.DesignResult;
import com.algoquest.grading.GraderUnavailableException;
import com.algoquest.shared.web.ApiException;
import java.time.Clock;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Design prompts (D-085). The learner writes a design under the prompt's headings; the grader
 * scores it with the five-category rubric. The reference design is sent only with a graded answer.
 * No XP is awarded in the pilot.
 */
@Service
public class DesignService {

  /** Answers per prompt per player per UTC day: protects the free grading quota. */
  static final int DAILY_LIMIT = 3;

  static final int MIN_SECTION = 10;
  static final int MAX_SECTION = DesignPrompt.MAX_SECTION;

  private static final Logger log = LoggerFactory.getLogger(DesignService.class);

  private final ContentCatalog catalog;
  private final GameService game;
  private final DesignGrader grader;
  private final DesignStore store;
  private final Clock clock;

  public DesignService(
      ContentCatalog catalog,
      GameService game,
      DesignGrader grader,
      DesignStore store,
      Clock clock) {
    this.catalog = catalog;
    this.game = game;
    this.grader = grader;
    this.store = store;
    this.clock = clock;
  }

  /**
   * A prompt in a level's list, with this player's best total score, if any. {@code passedFirstTry}
   * is null until the player has answered; it tells whether the first graded answer met the pass
   * standard, which is what counts toward the readiness of a mock track (T-756).
   */
  public record PromptSummary(
      String id, String title, String form, Integer bestScore, Boolean passedFirstTry) {}

  /** What a player sees before answering: no criteria, no full-mark designs, no reference. */
  public record PromptView(
      String id,
      int level,
      String levelTitle,
      String title,
      String prompt,
      List<String> facts,
      List<String> scope,
      String form,
      List<String> sections,
      int answersLeftToday) {}

  /** One rubric category with the points earned and the maximum. */
  public record CategoryScore(String category, int points, int max) {}

  public record AnswerResult(
      int total,
      List<CategoryScore> categories,
      String strengths,
      String improve,
      DesignPrompt.Reference reference,
      int answersLeftToday) {}

  public List<PromptSummary> list(UUID userId, int level) {
    return list(userId, level, "en");
  }

  public List<PromptSummary> list(UUID userId, int level, String locale) {
    LevelContent content =
        catalog
            .level(level)
            .filter(LevelContent::available)
            .orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "Not Found", "Level not found."));
    game.requireUnlocked(userId, level);
    Map<String, Integer> best = store.bestScores(userId);
    Map<String, Boolean> firstTry = store.firstTryPasses(userId);
    return content.designs().stream()
        .map(
            d -> {
              DesignTranslation t = catalog.designTranslation(d.id(), locale);
              return new PromptSummary(
                  d.id(),
                  t == null ? d.title() : t.title(),
                  d.formOrDefault(),
                  best.get(d.id()),
                  firstTry.get(d.id()));
            })
        .toList();
  }

  public PromptView view(UUID userId, String id) {
    return view(userId, id, "en");
  }

  public PromptView view(UUID userId, String id, String locale) {
    DesignPrompt prompt = playable(userId, id);
    DesignTranslation t = catalog.designTranslation(id, locale);
    return new PromptView(
        prompt.id(),
        prompt.level(),
        catalog.level(prompt.level()).orElseThrow().info().title(),
        t == null ? prompt.title() : t.title(),
        t == null ? prompt.prompt() : t.prompt(),
        t == null ? prompt.facts() : t.facts(),
        t == null ? prompt.scope() : t.scope(),
        prompt.formOrDefault(),
        prompt.sections(),
        answersLeft(userId, id));
  }

  public AnswerResult answer(UUID userId, String id, DesignAnswer request) {
    return answer(userId, id, request, "en");
  }

  public AnswerResult answer(UUID userId, String id, DesignAnswer request, String locale) {
    DesignPrompt prompt = playable(userId, id);
    DesignAnswer answer = cleaned(prompt, request);
    int left = answersLeft(userId, id);
    if (left <= 0) {
      throw new ApiException(
          HttpStatus.TOO_MANY_REQUESTS,
          "Daily limit reached",
          "You have answered this prompt " + DAILY_LIMIT + " times today. Try again tomorrow.");
    }
    long started = System.nanoTime();
    DesignResult graded;
    try {
      graded = grader.grade(prompt, answer);
    } catch (GraderUnavailableException e) {
      log.warn("Design grading unavailable for {}: {}", prompt.id(), e.reason());
      throw e;
    }
    int gradingMs = (int) ((System.nanoTime() - started) / 1_000_000);
    store.save(userId, prompt.id(), answer, graded, grader.name(), gradingMs, clock.instant());
    return new AnswerResult(
        graded.total(),
        List.of(
            new CategoryScore("requirements", graded.requirements(), DesignResult.MAX_REQUIREMENTS),
            new CategoryScore("estimation", graded.estimation(), DesignResult.MAX_ESTIMATION),
            new CategoryScore("design", graded.design(), DesignResult.MAX_DESIGN),
            new CategoryScore("data", graded.data(), DesignResult.MAX_DATA),
            new CategoryScore("tradeoffs", graded.tradeoffs(), DesignResult.MAX_TRADEOFFS)),
        graded.strengths(),
        graded.improve(),
        localizedReference(prompt, locale),
        left - 1);
  }

  private DesignPrompt.Reference localizedReference(DesignPrompt prompt, String locale) {
    DesignTranslation t = catalog.designTranslation(prompt.id(), locale);
    return t == null ? prompt.reference() : t.reference();
  }

  /** Exactly the prompt's headings, each stripped and of an allowed length, in prompt order. */
  private static DesignAnswer cleaned(DesignPrompt prompt, DesignAnswer request) {
    if (request == null || request.sections() == null) {
      throw invalid();
    }
    List<String> sections = prompt.sections();
    if (!request.sections().keySet().stream().allMatch(sections::contains)) {
      throw invalid();
    }
    Map<String, String> parts = new LinkedHashMap<>();
    for (String section : sections) {
      String text = request.get(section).strip();
      if (text.length() < MIN_SECTION || text.length() > prompt.maxSection()) {
        throw invalid();
      }
      parts.put(section, text);
    }
    return new DesignAnswer(parts);
  }

  private static ApiException invalid() {
    return new ApiException(
        HttpStatus.BAD_REQUEST,
        "Bad Request",
        "Write every section, each between "
            + MIN_SECTION
            + " and "
            + MAX_SECTION
            + " characters (a mock answer up to "
            + DesignPrompt.MAX_MOCK_ANSWER
            + ").");
  }

  private DesignPrompt playable(UUID userId, String id) {
    DesignPrompt prompt =
        catalog
            .design(id)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND, "Not Found", "Design prompt not found."));
    game.requireUnlocked(userId, prompt.level());
    return prompt;
  }

  private int answersLeft(UUID userId, String id) {
    return Math.max(0, DAILY_LIMIT - store.countToday(userId, id, clock.instant()));
  }
}
