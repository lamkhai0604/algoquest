package com.algoquest.access.signin;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Limits wrong password attempts (T-716). Failures are counted per account and per client address,
 * never in one global counter, so one attacker cannot lock every account out. Both counters expire
 * after {@link #window}. Only accounts that exist are counted by name; any other email counts
 * against the address alone, and the address table has a fixed size, so memory cannot grow without
 * bound.
 */
final class SignInThrottle {

  static final int MAX_TRACKED_ADDRESSES = 10_000;

  private final int maxPerAccount;
  private final int maxPerAddress;
  private final Duration window;
  private final Map<String, Deque<Instant>> byAccount = new LinkedHashMap<>();
  private final Map<String, Deque<Instant>> byAddress = new LinkedHashMap<>();

  SignInThrottle(int maxPerAccount, int maxPerAddress, Duration window) {
    this.maxPerAccount = maxPerAccount;
    this.maxPerAddress = maxPerAddress;
    this.window = window;
  }

  /** The key for an email: trimmed and lower-case, so spelling variants share one counter. */
  static String key(String email) {
    return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
  }

  /** True when this address, or the account named by {@code accountKey}, is over its limit. */
  synchronized boolean blocked(String accountKey, String address, Instant now) {
    return count(byAddress, address, now) >= maxPerAddress
        || (accountKey != null && count(byAccount, accountKey, now) >= maxPerAccount);
  }

  /** Records a wrong attempt. {@code accountKey} is null when the email is not a real account. */
  synchronized void failed(String accountKey, String address, Instant now) {
    record(byAddress, address, now);
    if (accountKey != null) {
      record(byAccount, accountKey, now);
    }
  }

  /** Clears the counter of the account that signed in; other counters stay as they are. */
  synchronized void succeeded(String accountKey) {
    byAccount.remove(accountKey);
  }

  private int count(Map<String, Deque<Instant>> table, String key, Instant now) {
    Deque<Instant> times = table.get(key);
    if (times == null) {
      return 0;
    }
    expire(times, now);
    if (times.isEmpty()) {
      table.remove(key);
    }
    return times.size();
  }

  private void record(Map<String, Deque<Instant>> table, String key, Instant now) {
    if (!table.containsKey(key) && table.size() >= MAX_TRACKED_ADDRESSES) {
      dropExpiredOrOldest(table, now);
    }
    Deque<Instant> times = table.computeIfAbsent(key, k -> new ArrayDeque<>());
    expire(times, now);
    times.addLast(now);
  }

  private void expire(Deque<Instant> times, Instant now) {
    Instant oldest = now.minus(window);
    while (!times.isEmpty() && times.peekFirst().isBefore(oldest)) {
      times.removeFirst();
    }
  }

  private void dropExpiredOrOldest(Map<String, Deque<Instant>> table, Instant now) {
    for (Iterator<Deque<Instant>> it = table.values().iterator(); it.hasNext(); ) {
      Deque<Instant> times = it.next();
      expire(times, now);
      if (times.isEmpty()) {
        it.remove();
      }
    }
    if (table.size() >= MAX_TRACKED_ADDRESSES) {
      Iterator<String> first = table.keySet().iterator();
      first.next();
      first.remove();
    }
  }

  int trackedAddresses() {
    return byAddress.size();
  }
}
