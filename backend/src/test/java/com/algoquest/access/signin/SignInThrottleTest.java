package com.algoquest.access.signin;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class SignInThrottleTest {

  private static final Instant T0 = Instant.parse("2026-11-28T10:00:00Z");
  private final SignInThrottle throttle = new SignInThrottle(3, 5, Duration.ofMinutes(15));

  @Test
  void anAccountIsBlockedAfterItsLimitFromAnyAddress() {
    for (int i = 0; i < 3; i++) {
      throttle.failed("owner@example.com", "10.0.0." + i, T0);
    }
    assertThat(throttle.blocked("owner@example.com", "10.9.9.9", T0)).isTrue();
  }

  @Test
  void oneAccountBeingBlockedDoesNotBlockAnother() {
    for (int i = 0; i < 3; i++) {
      throttle.failed("owner@example.com", "10.0.0." + i, T0);
    }
    assertThat(throttle.blocked("guest@example.com", "10.9.9.9", T0)).isFalse();
  }

  @Test
  void anAddressIsBlockedAfterItsLimitEvenForUnknownEmails() {
    for (int i = 0; i < 5; i++) {
      throttle.failed(null, "10.0.0.1", T0);
    }
    assertThat(throttle.blocked(null, "10.0.0.1", T0)).isTrue();
    assertThat(throttle.blocked(null, "10.0.0.2", T0)).isFalse();
  }

  @Test
  void aSuccessClearsOnlyThatAccount() {
    for (int i = 0; i < 3; i++) {
      throttle.failed("owner@example.com", "10.0.0.1", T0);
      throttle.failed("guest@example.com", "10.0.0.2", T0);
    }
    throttle.succeeded("owner@example.com");
    assertThat(throttle.blocked("owner@example.com", "10.9.9.9", T0)).isFalse();
    assertThat(throttle.blocked("guest@example.com", "10.9.9.9", T0)).isTrue();
  }

  @Test
  void failuresExpireAfterTheWindow() {
    for (int i = 0; i < 3; i++) {
      throttle.failed("owner@example.com", "10.0.0.1", T0);
    }
    Instant later = T0.plus(Duration.ofMinutes(15)).plusSeconds(1);
    assertThat(throttle.blocked("owner@example.com", "10.0.0.1", later)).isFalse();
  }

  @Test
  void theAddressTableHasAFixedSize() {
    for (int i = 0; i < SignInThrottle.MAX_TRACKED_ADDRESSES + 500; i++) {
      throttle.failed(null, "addr-" + i, T0);
    }
    assertThat(throttle.trackedAddresses())
        .isLessThanOrEqualTo(SignInThrottle.MAX_TRACKED_ADDRESSES);
  }

  @Test
  void emailKeysIgnoreCaseAndPadding() {
    assertThat(SignInThrottle.key("  Owner@Example.COM ")).isEqualTo("owner@example.com");
    assertThat(SignInThrottle.key(null)).isEmpty();
  }
}
