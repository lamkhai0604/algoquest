import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { fakeApi, inFourHours, json, ME } from "../test/fakeApi";
import { renderAt } from "../test/renderApp";
import { getToken, setSession } from "./session";
import { optionsWait } from "./optionsWait";

const SIGN_IN = "http://localhost:8080/oauth2/authorization";

const isExchange = (url: unknown) =>
  String(url).endsWith("/api/v1/auth/exchange");

describe("sign-in", () => {
  it("sends a signed-out visitor to the sign-in page", () => {
    renderAt("/");

    expect(
      screen.getByRole("heading", { name: "Sign in to AlgoQuest" }),
    ).toBeVisible();
    expect(screen.queryByTitle("Total XP")).toBeNull();
  });

  it("links both providers to the backend sign-in when they are on", async () => {
    fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: false, oauth: true, password: false }),
    });
    renderAt("/sign-in");

    const google = await screen.findByRole("link", {
      name: "Continue with Google",
    });
    const github = screen.getByRole("link", { name: "Continue with GitHub" });
    expect(google).toHaveAttribute("href", `${SIGN_IN}/google`);
    expect(github).toHaveAttribute("href", `${SIGN_IN}/github`);
  });

  it("signs a visitor in with the demo and marks the account", async () => {
    fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: true, oauth: true, password: false }),
      "POST /api/v1/auth/demo": () => json(200, { code: "demo-code" }),
      "POST /api/v1/auth/exchange": () =>
        json(200, { token: "jwt-demo", expiresAt: inFourHours() }),
      "GET /api/v1/me": () =>
        json(200, {
          ...ME,
          displayName: "Demo visitor",
          roles: ["PLAYER", "DEMO"],
          permissions: ["game.play", "game.allLevels"],
        }),
    });
    renderAt("/sign-in");

    expect(
      screen.getByText(
        "Explain your approach in words; an AI grades it like an interviewer",
      ),
    ).toBeVisible();
    await userEvent.click(
      await screen.findByRole("button", {
        name: "Try the demo, no account needed",
      }),
    );

    await userEvent.click(
      await screen.findByRole("button", { name: "Account menu" }),
    );
    expect(screen.getByText("Demo visitor")).toBeVisible();
    expect(screen.getByText("Demo")).toBeVisible();
    expect(getToken()).toBe("jwt-demo");
  });

  it("explains when today's demo accounts are used up", async () => {
    fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: true, oauth: true, password: false }),
      "POST /api/v1/auth/demo": () =>
        json(429, { title: "Demo limit reached" }),
    });
    renderAt("/sign-in");

    await userEvent.click(
      await screen.findByRole("button", {
        name: "Try the demo, no account needed",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "demo accounts are used up",
    );
  });

  it("hides the demo when the server does not offer it", async () => {
    fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: false, oauth: true, password: false }),
    });
    renderAt("/sign-in");

    await screen.findByRole("link", { name: "Continue with Google" });
    expect(
      screen.queryByRole("button", { name: "Try the demo, no account needed" }),
    ).toBeNull();
  });

  it("offers only the owner's email and password form", async () => {
    const fetchFn = fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: false, oauth: false, password: true }),
      "POST /api/v1/auth/password": () => json(200, { code: "owner-code" }),
      "POST /api/v1/auth/exchange": () =>
        json(200, { token: "jwt-owner", expiresAt: inFourHours() }),
      "GET /api/v1/me": () => json(200, ME),
    });
    renderAt("/sign-in");

    await userEvent.type(
      await screen.findByLabelText("Email"),
      "owner@example.com",
    );
    await userEvent.type(screen.getByLabelText("Password"), "a-long-password");
    expect(
      screen.queryByRole("link", { name: "Continue with Google" }),
    ).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Continue with GitHub" }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Try the demo, no account needed" }),
    ).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(
      await screen.findByRole("heading", { name: "Learning Path" }),
    ).toBeVisible();
    expect(getToken()).toBe("jwt-owner");
    const call = fetchFn.mock.calls.find(([url]) =>
      String(url).endsWith("/api/v1/auth/password"),
    );
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({
      email: "owner@example.com",
      password: "a-long-password",
    });
  });

  describe("when the server does not answer", () => {
    const saved = { ...optionsWait };
    afterEach(() => Object.assign(optionsWait, saved));

    it("keeps asking while the server starts, then shows the options", async () => {
      Object.assign(optionsWait, { windowMs: 5_000, pauseMs: 10 });
      let calls = 0;
      fakeApi({
        "GET /api/v1/auth/options": () =>
          ++calls < 3
            ? json(500, { title: "Starting" })
            : json(200, { demo: false, oauth: true, password: false }),
      });
      renderAt("/sign-in");

      expect(
        await screen.findByRole("link", { name: "Continue with Google" }),
      ).toBeVisible();
      expect(calls).toBe(3);
      expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    });

    it("offers a retry after waiting, and the retry loads the options", async () => {
      Object.assign(optionsWait, { windowMs: 0, pauseMs: 10 });
      let down = true;
      fakeApi({
        "GET /api/v1/auth/options": () =>
          down
            ? json(500, { title: "Down" })
            : json(200, { demo: false, oauth: true, password: false }),
      });
      renderAt("/sign-in");

      const retry = await screen.findByRole("button", { name: "Try again" });
      expect(screen.getByRole("alert")).toHaveTextContent(
        "The server did not answer.",
      );
      down = false;
      await userEvent.click(retry);

      expect(
        await screen.findByRole("link", { name: "Continue with Google" }),
      ).toBeVisible();
      expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    });
  });

  it("says when the server offers no way to sign in", async () => {
    fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: false, oauth: false, password: false }),
    });
    renderAt("/sign-in");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sign-in is turned off on the server.",
    );
    expect(screen.queryByLabelText("Password")).toBeNull();
  });

  it("says when the email or password is wrong", async () => {
    fakeApi({
      "GET /api/v1/auth/options": () =>
        json(200, { demo: false, oauth: false, password: true }),
      "POST /api/v1/auth/password": () =>
        json(401, { title: "Wrong email or password" }),
    });
    renderAt("/sign-in");

    await userEvent.type(
      await screen.findByLabelText("Email"),
      "owner@example.com",
    );
    await userEvent.type(screen.getByLabelText("Password"), "not-the-password");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The email or password is wrong.",
    );
    expect(getToken()).toBeNull();
  });

  it("explains a failed sign-in", () => {
    renderAt("/sign-in?error=email-not-verified");

    expect(screen.getByRole("alert")).toHaveTextContent("no verified email");
  });

  it("trades the code for a token and opens the level map", async () => {
    const fetchFn = fakeApi({
      "POST /api/v1/auth/exchange": () =>
        json(200, { token: "jwt-1", expiresAt: inFourHours() }),
      "GET /api/v1/me": () => json(200, ME),
    });

    renderAt("/auth/callback?code=abc");

    expect(
      await screen.findByRole("heading", { name: "Learning Path" }),
    ).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getByText("Ann")).toBeVisible();
    expect(getToken()).toBe("jwt-1");
    const exchanges = fetchFn.mock.calls.filter(([url]) => isExchange(url));
    expect(exchanges).toHaveLength(1);
  });

  it("shows an error when the code was already used", async () => {
    fakeApi({
      "POST /api/v1/auth/exchange": () =>
        json(400, { title: "Invalid sign-in code" }),
    });

    renderAt("/auth/callback?code=used");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sign-in did not finish",
    );
    expect(getToken()).toBeNull();
  });

  it("signs out and returns to the sign-in page", async () => {
    fakeApi({ "GET /api/v1/me": () => json(200, ME) });
    setSession({ token: "jwt-1", expiresAt: inFourHours() });

    renderAt("/");
    await screen.findByRole("heading", { name: "Learning Path" });
    await userEvent.click(screen.getByRole("button", { name: "Account menu" }));
    await userEvent.click(screen.getByRole("button", { name: "Sign out" }));

    expect(
      await screen.findByRole("heading", { name: "Sign in to AlgoQuest" }),
    ).toBeVisible();
    expect(getToken()).toBeNull();
  });

  it("signs out when the server rejects the token", async () => {
    fakeApi({ "GET /api/v1/me": () => json(401, { title: "Unauthorized" }) });
    setSession({ token: "expired-on-server", expiresAt: inFourHours() });

    renderAt("/");

    expect(
      await screen.findByRole("heading", { name: "Sign in to AlgoQuest" }),
    ).toBeVisible();
  });
});
