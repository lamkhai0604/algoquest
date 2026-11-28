package com.algoquest.content.model;

/**
 * One entry of {@code content/levels.json}. {@code phase} is the Learning Path section: 1 Core
 * Foundations, 2 Problem-Solving Patterns, 3 Interview Mastery, 4 System Design. {@code track} is
 * the learning track the level belongs to (D-088); see {@link Tracks}.
 */
public record LevelInfo(
    int number, String slug, String title, String summary, int phase, String track) {}
