package com.algoquest.game;

import com.algoquest.access.AuthenticatedUser;
import com.algoquest.game.AttemptService.AttemptRequest;
import com.algoquest.game.AttemptService.AttemptResult;
import com.algoquest.game.GameViews.ActiveTime;
import com.algoquest.game.GameViews.LessonPage;
import com.algoquest.game.GameViews.LevelView;
import com.algoquest.game.GameViews.PatternCardEntry;
import com.algoquest.game.GameViews.ProblemItem;
import com.algoquest.game.GameViews.ProblemPage;
import com.algoquest.game.GameViews.QuickCheckAnswers;
import com.algoquest.game.GameViews.QuickCheckResult;
import com.algoquest.game.HintService.Hints;
import com.algoquest.game.HintService.Quota;
import com.algoquest.game.ProfileService.Profile;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Level map, lesson, problem, attempt, hint, and profile endpoints (FR-02 to FR-13). */
@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasPermission(null, 'game.play')")
public class PlayController {

  private final GameService game;
  private final AttemptService attempts;
  private final HintService hints;
  private final ProfileService profiles;

  public PlayController(
      GameService game, AttemptService attempts, HintService hints, ProfileService profiles) {
    this.game = game;
    this.attempts = attempts;
    this.hints = hints;
    this.profiles = profiles;
  }

  @GetMapping("/levels")
  public List<LevelView> levels(@AuthenticationPrincipal AuthenticatedUser user) {
    return game.levels(user.id());
  }

  @PostMapping("/levels/{number}/opened")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void opened(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable int number) {
    game.markOpened(user.id(), number);
  }

  @GetMapping("/pattern-cards")
  public List<PatternCardEntry> patternCards(@RequestParam(defaultValue = "en") String lang) {
    return game.patternCards(lang);
  }

  @GetMapping("/levels/{number}/lesson")
  public LessonPage lesson(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable int number,
      @RequestParam(defaultValue = "en") String lang) {
    return game.lesson(user.id(), number, lang);
  }

  @PostMapping("/levels/{number}/quick-check")
  public QuickCheckResult quickCheck(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable int number,
      @RequestBody QuickCheckAnswers answers) {
    return game.answerQuickCheck(user.id(), number, answers);
  }

  @GetMapping("/levels/{number}/problems")
  public List<ProblemItem> problems(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable int number,
      @RequestParam(defaultValue = "en") String lang) {
    return game.problems(user.id(), number, lang);
  }

  @GetMapping("/problems/{id}")
  public ProblemPage problem(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable String id,
      @RequestParam(defaultValue = "en") String lang) {
    return game.problem(user.id(), id, lang);
  }

  @PostMapping("/problems/{id}/heartbeat")
  public ActiveTime heartbeat(
      @AuthenticationPrincipal AuthenticatedUser user, @PathVariable String id) {
    return game.beat(user.id(), id);
  }

  @PostMapping("/problems/{id}/restart")
  public ActiveTime restart(
      @AuthenticationPrincipal AuthenticatedUser user, @PathVariable String id) {
    return game.restart(user.id(), id);
  }

  @PostMapping("/problems/{id}/attempts")
  public AttemptResult attempt(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable String id,
      @RequestBody AttemptRequest request,
      HttpServletRequest http) {
    return attempts.submit(user.id(), id, request, PlayerZone.of(http));
  }

  @GetMapping("/profile")
  public Profile profile(@AuthenticationPrincipal AuthenticatedUser user, HttpServletRequest http) {
    return profiles.profile(user.id(), PlayerZone.of(http));
  }

  @GetMapping("/problems/{id}/hints")
  public Hints openedHints(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable String id,
      @RequestParam(defaultValue = "en") String lang) {
    return hints.opened(user.id(), id, lang);
  }

  @PostMapping("/problems/{id}/hints")
  public Hints openHint(
      @AuthenticationPrincipal AuthenticatedUser user,
      @PathVariable String id,
      @RequestParam(defaultValue = "en") String lang) {
    return hints.openNext(user.id(), id, lang);
  }

  @GetMapping("/hints/quota")
  public Quota hintQuota(@AuthenticationPrincipal AuthenticatedUser user) {
    return hints.quota(user.id());
  }
}
