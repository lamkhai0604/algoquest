package com.algoquest.content;

import com.algoquest.content.model.DesignPrompt;
import com.algoquest.content.model.DesignTranslation;
import com.algoquest.content.model.Lesson;
import com.algoquest.content.model.LevelContent;
import com.algoquest.content.model.LevelInfo;
import com.algoquest.content.model.PatternCard;
import com.algoquest.content.model.PatternChallenge;
import com.algoquest.content.model.PatternTranslation;
import com.algoquest.content.model.Problem;
import com.algoquest.content.model.ProblemTranslation;
import com.algoquest.content.model.QuickCheckQuestion;
import com.algoquest.content.model.WalkthroughStep;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.ResourcePatternResolver;
import tools.jackson.core.JacksonException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * Reads the content folder (D-033): the level list, then for each level folder the lesson files and
 * the problem files. Every problem found is reported together, each with its file, and any problem
 * stops the load.
 */
final class ContentLoader {

  private static final JsonMapper JSON =
      JsonMapper.builder().enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

  private final ResourcePatternResolver resolver;
  private final String base;
  private final List<String> problems = new ArrayList<>();

  private ContentLoader(ResourcePatternResolver resolver, String base) {
    this.resolver = resolver;
    this.base = base.endsWith("/") ? base : base + "/";
  }

  /** Loads and validates all content under {@code base}, keyed by level number. */
  static Map<Integer, LevelContent> load(ResourcePatternResolver resolver, String base) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<Integer, LevelContent> levels = loader.loadAll();
    if (!loader.problems.isEmpty()) {
      throw new ContentException(loader.problems);
    }
    return levels;
  }

  /**
   * Loads optional VI lesson resources at startup. English remains authoritative for XP and
   * grading.
   */
  static Map<Integer, Lesson> loadVietnameseLessons(
      ResourcePatternResolver resolver, String base, Map<Integer, LevelContent> canonical) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<Integer, Lesson> translated = new TreeMap<>();
    for (LevelContent level : canonical.values()) {
      if (!level.available()) continue;
      String folder = folder(level.info()) + "locales/vi/";
      if (!resolver.getResource(loader.base + folder + "lesson.md").exists()) continue;
      String markdown = loader.readText(folder + "lesson.md");
      List<WalkthroughStep> walkthrough =
          loader.read(folder + "walkthrough.json", new TypeReference<List<WalkthroughStep>>() {});
      List<QuickCheckQuestion> quickCheck =
          loader.read(
              folder + "quick-check.json", new TypeReference<List<QuickCheckQuestion>>() {});
      QuickCheckQuestion intuition =
          loader.read(folder + "intuition.json", new TypeReference<QuickCheckQuestion>() {});
      if (markdown != null && walkthrough != null && quickCheck != null && intuition != null) {
        Lesson localized = new Lesson(markdown, walkthrough, quickCheck, intuition);
        loader.problems.addAll(
            ContentValidator.checkLocalizedLesson(folder, level.lesson(), localized));
        translated.put(level.info().number(), localized);
      }
    }
    if (!loader.problems.isEmpty()) throw new ContentException(loader.problems);
    return Map.copyOf(translated);
  }

  /**
   * Optional Vietnamese problem strings. Validation runs at startup, and an untranslated problem
   * continues to use canonical English content.
   */
  static Map<String, ProblemTranslation> loadVietnameseProblems(
      ResourcePatternResolver resolver, String base, Map<Integer, LevelContent> canonical) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<String, ProblemTranslation> localized = new TreeMap<>();
    for (LevelContent level : canonical.values()) {
      for (Problem problem : level.problems()) {
        if (!problem.isReady()) continue;
        String path = folder(level.info()) + "locales/vi/problems/" + problem.id() + ".json";
        if (!resolver.getResource(loader.base + path).exists()) continue;
        ProblemTranslation translation =
            loader.read(path, new TypeReference<ProblemTranslation>() {});
        if (translation != null) {
          loader.problems.addAll(
              ContentValidator.checkTranslatedProblem(path, problem, translation));
          localized.put(problem.id(), translation);
        }
      }
    }
    if (!loader.problems.isEmpty()) throw new ContentException(loader.problems);
    return Map.copyOf(localized);
  }

  /**
   * Optional Vietnamese Pattern Recognition challenges, one file per level. An untranslated
   * challenge keeps its English text.
   */
  static Map<String, PatternTranslation> loadVietnamesePatterns(
      ResourcePatternResolver resolver, String base, Map<Integer, LevelContent> canonical) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<String, PatternTranslation> localized = new TreeMap<>();
    for (LevelContent level : canonical.values()) {
      if (level.patterns().isEmpty()) continue;
      String path = folder(level.info()) + "locales/vi/patterns.json";
      if (!resolver.getResource(loader.base + path).exists()) continue;
      List<PatternTranslation> read =
          loader.read(path, new TypeReference<List<PatternTranslation>>() {});
      if (read == null) continue;
      loader.problems.addAll(
          ContentValidator.checkTranslatedPatterns(path, level.patterns(), read));
      for (PatternTranslation translation : read) {
        localized.put(translation.id(), translation);
      }
    }
    if (!loader.problems.isEmpty()) throw new ContentException(loader.problems);
    return Map.copyOf(localized);
  }

  /** Optional Vietnamese design prompts, one file per level. */
  static Map<String, DesignTranslation> loadVietnameseDesigns(
      ResourcePatternResolver resolver, String base, Map<Integer, LevelContent> canonical) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<String, DesignTranslation> localized = new TreeMap<>();
    for (LevelContent level : canonical.values()) {
      if (level.designs().isEmpty()) continue;
      String path = folder(level.info()) + "locales/vi/designs.json";
      if (!resolver.getResource(loader.base + path).exists()) continue;
      List<DesignTranslation> read =
          loader.read(path, new TypeReference<List<DesignTranslation>>() {});
      if (read == null) continue;
      loader.problems.addAll(ContentValidator.checkTranslatedDesigns(path, level.designs(), read));
      for (DesignTranslation translation : read) {
        localized.put(translation.id(), translation);
      }
    }
    if (!loader.problems.isEmpty()) throw new ContentException(loader.problems);
    return Map.copyOf(localized);
  }

  /** Optional pattern cards, one file per level (D-098). */
  static Map<Integer, PatternCard> loadPatternCards(
      ResourcePatternResolver resolver, String base, Map<Integer, LevelContent> canonical) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<Integer, PatternCard> cards = new TreeMap<>();
    for (LevelContent level : canonical.values()) {
      String path = folder(level.info()) + "pattern-card.json";
      if (!resolver.getResource(loader.base + path).exists()) continue;
      PatternCard card = loader.read(path, new TypeReference<PatternCard>() {});
      if (card == null) continue;
      loader.problems.addAll(ContentValidator.checkPatternCard(path, card));
      cards.put(level.info().number(), card);
    }
    if (!loader.problems.isEmpty()) throw new ContentException(loader.problems);
    return Map.copyOf(cards);
  }

  /** Optional Vietnamese pattern cards; an untranslated card keeps its English text. */
  static Map<Integer, PatternCard> loadVietnamesePatternCards(
      ResourcePatternResolver resolver,
      String base,
      Map<Integer, LevelContent> canonical,
      Map<Integer, PatternCard> english) {
    ContentLoader loader = new ContentLoader(resolver, base);
    Map<Integer, PatternCard> cards = new TreeMap<>();
    for (LevelContent level : canonical.values()) {
      PatternCard source = english.get(level.info().number());
      if (source == null) continue;
      String path = folder(level.info()) + "locales/vi/pattern-card.json";
      if (!resolver.getResource(loader.base + path).exists()) continue;
      PatternCard card = loader.read(path, new TypeReference<PatternCard>() {});
      if (card == null) continue;
      loader.problems.addAll(ContentValidator.checkTranslatedPatternCard(path, source, card));
      cards.put(level.info().number(), card);
    }
    if (!loader.problems.isEmpty()) throw new ContentException(loader.problems);
    return Map.copyOf(cards);
  }

  private Map<Integer, LevelContent> loadAll() {
    List<LevelInfo> infos = read("levels.json", new TypeReference<List<LevelInfo>>() {});
    if (infos == null) {
      return Map.of();
    }
    problems.addAll(ContentValidator.checkLevels(infos));
    Map<String, Resource> files = listFiles();
    Map<Integer, LevelContent> levels = new TreeMap<>();
    for (LevelInfo info : infos) {
      levels.put(info.number(), loadLevel(info, files));
    }
    for (String path : files.keySet()) {
      boolean known = infos.stream().anyMatch(i -> path.startsWith(folder(i)));
      if (!known) {
        problems.add(path + ": file is not inside a level listed in levels.json");
      }
    }
    return levels;
  }

  private LevelContent loadLevel(LevelInfo info, Map<String, Resource> files) {
    String folder = folder(info);
    if (files.keySet().stream().noneMatch(p -> p.startsWith(folder))) {
      return new LevelContent(info, null, List.of(), List.of(), List.of());
    }
    String markdown = readText(folder + "lesson.md");
    List<WalkthroughStep> walkthrough =
        read(folder + "walkthrough.json", new TypeReference<List<WalkthroughStep>>() {});
    List<QuickCheckQuestion> quickCheck =
        read(folder + "quick-check.json", new TypeReference<List<QuickCheckQuestion>>() {});
    QuickCheckQuestion intuition =
        read(folder + "intuition.json", new TypeReference<QuickCheckQuestion>() {});
    Lesson lesson = new Lesson(markdown, walkthrough, quickCheck, intuition);
    problems.addAll(ContentValidator.checkLesson(folder, lesson));

    List<Problem> levelProblems = new ArrayList<>();
    for (String path : files.keySet()) {
      if (path.startsWith(folder + "problems/") && path.endsWith(".json")) {
        Problem problem = read(path, new TypeReference<Problem>() {});
        if (problem != null) {
          problems.addAll(ContentValidator.checkProblem(path, info.number(), problem));
          levelProblems.add(problem);
        }
      }
    }
    List<PatternChallenge> patterns = List.of();
    if (files.containsKey(folder + "patterns.json")) {
      List<PatternChallenge> read =
          read(folder + "patterns.json", new TypeReference<List<PatternChallenge>>() {});
      if (read != null) {
        problems.addAll(ContentValidator.checkPatterns(folder, info.number(), read));
        patterns = List.copyOf(read);
      }
    }
    List<DesignPrompt> designs = List.of();
    if (files.containsKey(folder + "designs.json")) {
      List<DesignPrompt> read =
          read(folder + "designs.json", new TypeReference<List<DesignPrompt>>() {});
      if (read != null) {
        problems.addAll(ContentValidator.checkDesigns(folder, info.number(), read));
        designs = List.copyOf(read);
      }
    }
    return new LevelContent(info, lesson, List.copyOf(levelProblems), patterns, designs);
  }

  static String folder(LevelInfo info) {
    return "levels/" + info.number() + "-" + info.slug() + "/";
  }

  /** Every file under {@code levels/}, keyed by its path relative to the content root. */
  private Map<String, Resource> listFiles() {
    Map<String, Resource> files = new TreeMap<>();
    if (!resolver.getResource(base + "levels/").exists()) {
      return files; // no level has content yet
    }
    try {
      String root = resolver.getResource(base + "levels.json").getURL().toString();
      String prefix = root.substring(0, root.length() - "levels.json".length());
      for (Resource resource : resolver.getResources(base + "levels/**/*")) {
        if (resource.isReadable() && resource.getFilename() != null) {
          String url = resource.getURL().toString();
          if (url.startsWith(prefix) && !url.endsWith("/")) {
            files.put(url.substring(prefix.length()), resource);
          }
        }
      }
    } catch (IOException e) {
      problems.add("levels/: cannot list files (" + e.getMessage() + ")");
    }
    return files;
  }

  private <T> T read(String path, TypeReference<T> type) {
    Resource resource = resolver.getResource(base + path);
    if (!resource.exists()) {
      problems.add(path + ": missing");
      return null;
    }
    try (InputStream in = resource.getInputStream()) {
      return JSON.readValue(in, type);
    } catch (JacksonException | IOException e) {
      problems.add(path + ": " + firstLine(e.getMessage()));
      return null;
    }
  }

  private String readText(String path) {
    Resource resource = resolver.getResource(base + path);
    if (!resource.exists()) {
      problems.add(path + ": missing");
      return null;
    }
    try (InputStream in = resource.getInputStream()) {
      return new String(in.readAllBytes(), StandardCharsets.UTF_8);
    } catch (IOException e) {
      problems.add(path + ": " + e.getMessage());
      return null;
    }
  }

  private static String firstLine(String message) {
    if (message == null) {
      return "unreadable";
    }
    int end = message.indexOf('\n');
    return end < 0 ? message : message.substring(0, end);
  }
}
