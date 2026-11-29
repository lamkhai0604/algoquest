package com.algoquest.content.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class DesignPromptTest {

  private static DesignPrompt prompt(String form) {
    return new DesignPrompt("D1-x", 1, "T", "P", List.of(), List.of(), null, List.of(), null, form);
  }

  @Test
  void aMockHasOneFreeTextAnswerWithALongerLimit() {
    DesignPrompt mock = prompt(DesignPrompt.MOCK);
    assertThat(mock.sections()).containsExactly("answer");
    assertThat(mock.maxSection()).isEqualTo(DesignPrompt.MAX_MOCK_ANSWER);
  }

  @Test
  void otherFormsKeepTheirHeadingsAndLimit() {
    assertThat(prompt(DesignPrompt.ROUTINE).sections()).hasSize(8);
    assertThat(prompt(null).sections()).hasSize(4);
    assertThat(prompt(null).maxSection()).isEqualTo(DesignPrompt.MAX_SECTION);
  }
}
