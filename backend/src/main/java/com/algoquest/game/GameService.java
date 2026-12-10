package com.algoquest.game;

import com.algoquest.access.AccessService;
import com.algoquest.access.Permission;
import com.algoquest.access.Scope;
import com.algoquest.content.ContentCatalog;
import com.algoquest.content.ContentViews.LessonView;
import com.algoquest.content.ContentViews.ProblemView;
import com.algoquest.content.model.LevelContent;
import com.algoquest.content.model.LevelInfo;
import com.algoquest.content.model.Problem;
import com.algoquest.content.model.QuickCheckQuestion;
import com.algoquest.content.model.Tracks;
import com.algoquest.game.AttemptService.AttemptResult;
import com.algoquest.game.GameViews.ActiveTime;
import com.algoquest.game.GameViews.LessonPage;
import com.algoquest.game.GameViews.LevelView;
import com.algoquest.game.GameViews.PatternCardEntry;
import com.algoquest.game.GameViews.ProblemItem;
import com.algoquest.game.GameViews.ProblemPage;
import com.algoquest.game.GameViews.QuickCheckAnswers;
import com.algoquest.game.GameViews.QuickCheckResult;
import com.algoquest.game.domain.Difficulty;
import com.algoquest.game.domain.GameRules;
import com.algoquest.game.domain.LevelRules;
import com.algoquest.game.domain.LevelState;
import com.algoquest.game.domain.ProblemProgress;
import com.algoquest.game.domain.XpRules;
import com.algoquest.shared.web.ApiException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.OptionalInt;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Level map, lessons, and problems as one player sees them (FR-02 to FR-04). */
@Service
public class GameService {

  private static final List<String> DIFFICULTY_ORDER = List.of("Easy", "Medium", "Hard");

  private final ContentCatalog catalog;
  private final ProgressStore progress;
  private final TestStore tests;
  private final ProblemTimeStore times;
  private final QuickCheckStore quickChecks;
  private final AttemptStore attempts;
  private final GameRulesService rules;
  private final AccessService access;

  public GameService(
      ContentCatalog catalog,
      ProgressStore progress,
      TestStore tests,
      ProblemTimeStore times,
      QuickCheckStore quickChecks,
      AttemptStore attempts,
      GameRulesService rules,
      AccessService access) {
    this.catalog = catalog;
    this.progress = progress;
    this.tests = tests;
    this.times = times;
    this.quickChecks = quickChecks;
    this.access = access;
    this.attempts = attempts;
    this.rules = rules;
  }

  @Transactional(readOnly = true)
  public List<LevelView> levels(UUID userId) {
    Map<Integer, Integer> xpByLevel = progress.xpByLevel(userId);
    Map<String, ProblemProgress> byProblem = progress.byProblem(userId);
    Map<Integer, Integer> best = tests.bestScores(userId);
    Set<Integer> checked = quickChecks.doneLevels(userId);
    GameRules current = rules.current();
    boolean all = allLevels(userId);
    int lastOpened = progress.lastOpenedLevel(userId).orElse(-1);
    List<LevelView> result = new ArrayList<>();
    for (LevelContent level : catalog.levels()) {
      int number = level.info().number();
      int xp = xpByLevel.getOrDefault(number, 0);
      int playable = 0;
      int solved = 0;
      for (Problem problem : level.problems()) {
        if (isPractice(problem) && problem.isReady()) {
          playable++;
          if (byProblem.getOrDefault(problem.id(), ProblemProgress.NEW).solved()) {
            solved++;
          }
        }
      }
      result.add(
          new LevelView(
              number,
              level.info().slug(),
              level.info().title(),
              level.info().summary(),
              level.info().phase(),
              level.info().track(),
              level.available(),
              all ? LevelState.OPEN : levelState(current, level.info(), best, checked),
              LevelRules.barXp(current, xp, number),
              XpRules.levelTarget(current, number),
              all || LevelRules.practiceOpen(current, xp, number),
              Tracks.hasLevelTests(level.info().track())
                  && (all || LevelRules.testOpen(current, xp, number)),
              playable,
              solved,
              best.get(number),
              number == lastOpened));
    }
    return result;
  }

  @Transactional(readOnly = true)
  public LessonPage lesson(UUID userId, int number) {
    return lesson(userId, number, "en");
  }

  /** Every pattern card in level order. Cards hold no answers, so every player may read them. */
  public List<PatternCardEntry> patternCards(String locale) {
    List<PatternCardEntry> entries = new ArrayList<>();
    catalog.patternCards(locale).forEach((n, card) -> entries.add(new PatternCardEntry(n, card)));
    return entries;
  }

  @Transactional(readOnly = true)
  public LessonPage lesson(UUID userId, int number, String locale) {
    LevelContent level = openLevel(userId, number);
    LessonView lesson = LessonView.of(level, catalog.lesson(number, locale));
    return new LessonPage(
        lesson, quickChecks.done(userId, number), catalog.patternCard(number, locale));
  }

  /**
   * Checks the quick check answers. When every answer is correct the level gets 5 XP, once (D-041);
   * answering again changes nothing.
   */
  @Transactional
  public QuickCheckResult answerQuickCheck(UUID userId, int number, QuickCheckAnswers answers) {
    LevelContent level = openLevel(userId, number);
    List<QuickCheckQuestion> questions = level.lesson().quickCheck();
    List<Integer> given =
        answers == null || answers.answers() == null ? List.of() : answers.answers();
    if (given.size() != questions.size()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "Invalid answers",
          "Answer each of the " + questions.size() + " questions.");
    }
    List<Boolean> correct = new ArrayList<>();
    for (int i = 0; i < questions.size(); i++) {
      correct.add(given.get(i) != null && given.get(i) == questions.get(i).answer());
    }
    boolean allCorrect = !correct.contains(false);
    int gained = 0;
    GameRules current = rules.current();
    if (allCorrect && quickChecks.complete(userId, number, current.quickCheckXp())) {
      gained = current.quickCheckXp();
    }
    int xp = progress.xpByLevel(userId).getOrDefault(number, 0);
    return new QuickCheckResult(
        correct,
        allCorrect || quickChecks.done(userId, number),
        gained,
        LevelRules.barXp(current, xp, number),
        XpRules.levelTarget(current, number));
  }

  @Transactional(readOnly = true)
  public List<ProblemItem> problems(UUID userId, int number) {
    return problems(userId, number, "en");
  }

  @Transactional(readOnly = true)
  public List<ProblemItem> problems(UUID userId, int number, String locale) {
    LevelContent level = openLevel(userId, number);
    LevelState state = state(userId, number);
    Map<String, ProblemProgress> byProblem = progress.byProblem(userId);
    Set<String> done = progress.practiceDone(userId);
    Set<String> started = times.started(userId);
    boolean all = allLevels(userId);
    List<ProblemItem> result = new ArrayList<>();
    for (Problem problem : inOrder(level)) {
      ProblemProgress mine = byProblem.getOrDefault(problem.id(), ProblemProgress.NEW);
      boolean tried = byProblem.containsKey(problem.id());
      boolean locked =
          !LevelRules.canOpen(state, Difficulty.fromLabel(problem.difficulty()))
              || (!all && !tried && !previousSolved(level, problem, byProblem));
      result.add(
          new ProblemItem(
              problem.id(),
              catalog.problemTranslation(problem.id(), locale) == null
                  ? problem.title()
                  : catalog.problemTranslation(problem.id(), locale).title(),
              problem.difficulty(),
              problem.status(),
              locked,
              mine.solved(),
              mine.xpAwarded(),
              done.contains(problem.id()),
              tried,
              !tried && started.contains(problem.id())));
    }
    return result;
  }

  @Transactional(readOnly = true)
  public ProblemPage problem(UUID userId, String id) {
    return problem(userId, id, "en");
  }

  @Transactional(readOnly = true)
  public ProblemPage problem(UUID userId, String id, String locale) {
    Problem problem = playableProblem(userId, id);
    AttemptResult last = null;
    // A level reset removes the progress row; older attempts then stay in the log only.
    if (progress.byProblem(userId).containsKey(problem.id())) {
      int levelXp = progress.xpByLevel(userId).getOrDefault(problem.level(), 0);
      last =
          attempts
              .latest(userId, problem.id(), AttemptService.EXPLAIN)
              .map(a -> AttemptResult.of(rules.current(), a, levelXp, problem.level()))
              .orElse(null);
    }
    LevelContent level = catalog.level(problem.level()).orElseThrow();
    List<Problem> order = inOrder(level);
    int index = order.indexOf(problem);
    String next =
        index >= 0 && index + 1 < order.size() && order.get(index + 1).isReady()
            ? order.get(index + 1).id()
            : null;
    return new ProblemPage(
        ProblemView.of(problem, catalog.problemTranslation(problem.id(), locale)),
        times.activeSeconds(userId, problem.id()),
        last,
        next);
  }

  /** Localize only the publicly opened hints; never alter hint usage or quota. */
  List<String> hintTexts(Problem problem, String locale) {
    var translation = catalog.problemTranslation(problem.id(), locale);
    return translation == null ? problem.hints() : translation.hints();
  }

  /** Adds a heartbeat of working time (D-043). */
  @Transactional
  public ActiveTime beat(UUID userId, String id) {
    Problem problem = playableProblem(userId, id);
    return new ActiveTime(times.beat(userId, problem.id()));
  }

  /** Starts the problem's clock again: Start again or Retry (D-043). */
  @Transactional
  public ActiveTime restart(UUID userId, String id) {
    Problem problem = playableProblem(userId, id);
    times.restart(userId, problem.id());
    return new ActiveTime(0);
  }

  /**
   * The full problem (with its answer key) when this player may play it: a practice problem that is
   * ready, in a level and difficulty their level state opens.
   */
  public Problem playableProblem(UUID userId, String id) {
    Problem problem = catalog.problem(id).filter(GameService::isPractice).orElse(null);
    if (problem == null) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Not Found", "Problem not found.");
    }
    if (!problem.isReady()) {
      throw forbidden("This problem is coming in a later version.");
    }
    LevelState state = state(userId, problem.level());
    if (!LevelRules.canOpen(state, Difficulty.fromLabel(problem.difficulty()))) {
      throw forbidden("This problem is locked.");
    }
    LevelContent level = catalog.level(problem.level()).orElseThrow();
    Map<String, ProblemProgress> byProblem = progress.byProblem(userId);
    // A problem with progress stays open even if the order changed later (D-042).
    if (!byProblem.containsKey(problem.id())
        && !previousSolved(level, problem, byProblem)
        && !allLevels(userId)) {
      throw forbidden("Solve the problem before this one first.");
    }
    return problem;
  }

  /** Remembers the level the player opened last, for the Continue card (T-727). */
  @Transactional
  public void markOpened(UUID userId, int level) {
    if (catalog.level(level).isEmpty()) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Not Found", "This level does not exist.");
    }
    requireUnlocked(userId, level);
    progress.setLastOpenedLevel(userId, level);
  }

  /** Throws 403 unless the player has unlocked this level (any state but locked). */
  public void requireUnlocked(UUID userId, int level) {
    if (state(userId, level) == LevelState.LOCKED) {
      throw forbidden("This level is locked.");
    }
  }

  /** The player's state for a level, from the best test score of the level before it. */
  LevelState state(UUID userId, int level) {
    if (allLevels(userId)) {
      return LevelState.OPEN;
    }
    LevelInfo info = catalog.level(level).map(LevelContent::info).orElse(null);
    if (info == null) {
      return LevelState.LOCKED;
    }
    return levelState(
        rules.current(), info, tests.bestScores(userId), quickChecks.doneLevels(userId));
  }

  /**
   * The state of a level from the previous level of the same track (D-088). Tracks with level tests
   * use the best test score. Tracks without them (System Design, D-092) open the next level once
   * the player has finished the quick check of the previous one (D-093).
   */
  private LevelState levelState(
      GameRules current, LevelInfo info, Map<Integer, Integer> best, Set<Integer> checked) {
    OptionalInt previous = previousInTrack(info);
    if (previous.isEmpty() && Tracks.entryTrack(info.track()) != null) {
      previous = lastLevelOf(Tracks.entryTrack(info.track()));
    }
    if (!Tracks.hasLevelTests(info.track())) {
      return previous.isEmpty() || checked.contains(previous.getAsInt())
          ? LevelState.OPEN
          : LevelState.LOCKED;
    }
    return LevelRules.state(
        current,
        previous.isEmpty(),
        previous.isPresent() ? optional(best.get(previous.getAsInt())) : OptionalInt.empty());
  }

  /** The number of the closest earlier level of the same track, if there is one. */
  OptionalInt previousInTrack(LevelInfo info) {
    return catalog.levels().stream()
        .map(LevelContent::info)
        .filter(other -> other.track().equals(info.track()) && other.number() < info.number())
        .mapToInt(LevelInfo::number)
        .max();
  }

  /** The number of the last level of a track, if the track has levels. */
  private OptionalInt lastLevelOf(String track) {
    return catalog.levels().stream()
        .map(LevelContent::info)
        .filter(other -> other.track().equals(track))
        .mapToInt(LevelInfo::number)
        .max();
  }

  /** The track of a level, or null when the level does not exist. */
  String trackOf(int level) {
    return catalog.level(level).map(content -> content.info().track()).orElse(null);
  }

  /** Whether the player may open every available level for testing (Owner, D-055). */
  public boolean allLevels(UUID userId) {
    return access.hasPermission(userId, Scope.GLOBAL, Permission.GAME_ALL_LEVELS);
  }

  private static OptionalInt optional(Integer score) {
    return score == null ? OptionalInt.empty() : OptionalInt.of(score);
  }

  private LevelContent openLevel(UUID userId, int number) {
    LevelContent level = catalog.level(number).orElse(null);
    if (level == null || !level.available()) {
      throw new ApiException(HttpStatus.NOT_FOUND, "Not Found", "This level has no content yet.");
    }
    if (state(userId, number) == LevelState.LOCKED) {
      throw forbidden("This level is locked.");
    }
    return level;
  }

  private static ApiException forbidden(String detail) {
    return new ApiException(HttpStatus.FORBIDDEN, "Forbidden", detail);
  }

  private static boolean isPractice(Problem problem) {
    return "practice".equals(problem.use());
  }

  /** The level's practice problems in play order: by difficulty, then content order, then ID. */
  private static List<Problem> inOrder(LevelContent level) {
    List<Problem> result = new ArrayList<>();
    for (Problem problem : level.problems()) {
      if (isPractice(problem)) {
        result.add(problem);
      }
    }
    result.sort(GameService::byDifficultyThenId);
    return result;
  }

  /**
   * Problems open in order (D-042): the first one is open, and each later one opens when the one
   * before it is solved. A problem the player already has progress on is never locked again.
   */
  private static boolean previousSolved(
      LevelContent level, Problem problem, Map<String, ProblemProgress> byProblem) {
    List<Problem> order = inOrder(level);
    int index = order.indexOf(problem);
    if (index <= 0) {
      return true;
    }
    String previous = order.get(index - 1).id();
    return byProblem.getOrDefault(previous, ProblemProgress.NEW).solved();
  }

  private static int byDifficultyThenId(Problem a, Problem b) {
    int byDifficulty =
        Integer.compare(
            DIFFICULTY_ORDER.indexOf(a.difficulty()), DIFFICULTY_ORDER.indexOf(b.difficulty()));
    if (byDifficulty != 0) {
      return byDifficulty;
    }
    int byOrder = Integer.compare(orderOf(a), orderOf(b));
    return byOrder != 0 ? byOrder : a.id().compareTo(b.id());
  }

  private static int orderOf(Problem problem) {
    return problem.order() == null ? Integer.MAX_VALUE : problem.order();
  }
}
