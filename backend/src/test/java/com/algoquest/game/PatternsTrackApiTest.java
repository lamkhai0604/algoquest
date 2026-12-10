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

/**
 * The design patterns elective opens after the last object-oriented quick check and shows pattern
 * cards (D-097, D-098).
 */
@SpringBootTest(properties = "algoquest.content.location=classpath:content-fixtures/patterns/")
@ActiveProfiles("test")
@Transactional
class PatternsTrackApiTest {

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
    UUID id = access.signIn(new SignInProfile("github", "dp-1", "dp@example.com", "Learner"));
    player =
        authentication(
            new UsernamePasswordAuthenticationToken(new AuthenticatedUser(id), null, List.of()));
  }

  @Test
  void theFirstPatternLevelStaysLockedUntilTheLastObjectOrientedQuickCheckIsDone()
      throws Exception {
    mvc.perform(get("/api/v1/levels").with(player))
        .andExpect(jsonPath("$[0].state").value("OPEN"))
        .andExpect(jsonPath("$[1].state").value("LOCKED"));
    mvc.perform(get("/api/v1/levels/2/lesson").with(player)).andExpect(status().isForbidden());
  }

  @Test
  void finishingTheLastObjectOrientedQuickCheckOpensThePatternsTrack() throws Exception {
    mvc.perform(
            post("/api/v1/levels/1/quick-check")
                .with(player)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"answers\":[1, 0]}"))
        .andExpect(status().isOk());

    mvc.perform(get("/api/v1/levels").with(player)).andExpect(jsonPath("$[1].state").value("OPEN"));
    mvc.perform(get("/api/v1/levels/2/lesson").with(player))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.patternCard.name").value("Builder"))
        .andExpect(jsonPath("$.patternCard.category").value("creational"));
  }

  @Test
  void aLevelWithoutACardHasNoPatternCard() throws Exception {
    mvc.perform(get("/api/v1/levels/1/lesson").with(player))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.patternCard").doesNotExist());
  }

  @Test
  void theCatalogListsEveryCardWithItsLevel() throws Exception {
    mvc.perform(get("/api/v1/pattern-cards").with(player))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(1))
        .andExpect(jsonPath("$[0].level").value(2))
        .andExpect(jsonPath("$[0].card.name").value("Builder"));
  }
}
