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
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

/** The level a learner opened last, for the Continue card (T-727). */
@SpringBootTest(properties = "algoquest.content.location=classpath:content-fixtures/valid/")
@ActiveProfiles("test")
@Transactional
class LastOpenedLevelApiTest {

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
    UUID playerId = access.signIn(new SignInProfile("github", "t-9", "last@example.com", "Last"));
    player =
        authentication(
            new UsernamePasswordAuthenticationToken(
                new AuthenticatedUser(playerId), null, List.of()));
  }

  @Test
  void noLevelIsMarkedBeforeTheLearnerOpensOne() throws Exception {
    mvc.perform(get("/api/v1/levels").with(player))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].lastOpened").value(false))
        .andExpect(jsonPath("$[1].lastOpened").value(false));
  }

  @Test
  void openingALevelMarksItAndOnlyIt() throws Exception {
    mvc.perform(post("/api/v1/levels/1/opened").with(player)).andExpect(status().isNoContent());

    mvc.perform(get("/api/v1/levels").with(player))
        .andExpect(jsonPath("$[0].lastOpened").value(true))
        .andExpect(jsonPath("$[1].lastOpened").value(false));
  }

  @Test
  void aLockedLevelCannotBeMarked() throws Exception {
    mvc.perform(post("/api/v1/levels/2/opened").with(player)).andExpect(status().isForbidden());
  }

  @Test
  void anUnknownLevelIsNotFound() throws Exception {
    mvc.perform(post("/api/v1/levels/99/opened").with(player)).andExpect(status().isNotFound());
  }
}
