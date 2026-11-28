package com.algoquest.game;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.algoquest.access.AccessService;
import com.algoquest.access.AuthenticatedUser;
import com.algoquest.access.SignInProfile;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

/** System Design levels have no test, so finishing a quick check opens the next level (D-093). */
@SpringBootTest(properties = "algoquest.content.location=classpath:content-fixtures/system-design/")
@ActiveProfiles("test")
@Transactional
class SystemDesignUnlockApiTest {

  @Autowired private WebApplicationContext context;
  @Autowired private AccessService access;

  private MockMvc mvc;
  private RequestPostProcessor player;

  @BeforeEach
  void setUp() {
    mvc =
        MockMvcBuilders.webAppContextSetup(context)
            .apply(SecurityMockMvcConfigurers.springSecurity())
            .build();
    UUID id = access.signIn(new SignInProfile("github", "sd-1", "sd@example.com", "Designer"));
    player =
        authentication(
            new UsernamePasswordAuthenticationToken(new AuthenticatedUser(id), null, List.of()));
  }

  private void quickCheck(String answers) throws Exception {
    mvc.perform(
            post("/api/v1/levels/1/quick-check")
                .with(player)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"answers\":" + answers + "}"))
        .andExpect(status().isOk());
  }

  @Test
  void theNextLevelStaysLockedUntilTheQuickCheckIsFinished() throws Exception {
    mvc.perform(get("/api/v1/levels").with(player))
        .andExpect(jsonPath("$[0].state").value("OPEN"))
        .andExpect(jsonPath("$[0].testOpen").value(false))
        .andExpect(jsonPath("$[1].state").value("LOCKED"));
    mvc.perform(get("/api/v1/levels/2/lesson").with(player)).andExpect(status().isForbidden());
  }

  @Test
  void aWrongAnswerDoesNotOpenTheNextLevel() throws Exception {
    quickCheck("[0, 1]");
    mvc.perform(get("/api/v1/levels").with(player))
        .andExpect(jsonPath("$[1].state").value("LOCKED"));
  }

  @Test
  void finishingTheQuickCheckOpensTheNextLevel() throws Exception {
    quickCheck("[1, 0]");
    mvc.perform(get("/api/v1/levels").with(player))
        .andExpect(jsonPath("$[1].state").value("OPEN"));
    mvc.perform(get("/api/v1/levels/2/lesson").with(player)).andExpect(status().isOk());
  }
}
