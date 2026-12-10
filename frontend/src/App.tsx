import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { useServerWaking } from "./api";
import {
  AuthCallbackPage,
  AuthProvider,
  RequireAuth,
  SignInPage,
  useAuth,
} from "./auth";
import { AppFooter, AppHeader, LoadingState, WakingServer } from "./components";
import type { HeaderAccount } from "./components";
import { hintsLeft, streakDays, totalXp, useGame } from "./game/gameContext";
import { GameProvider } from "./game/GameProvider";
import { HomePage } from "./pages/HomePage";
import { LevelPage } from "./pages/LevelPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { VipPage } from "./pages/VipPage";
import { ThemeProvider } from "./theme/ThemeProvider";

/**
 * Pages other than the home page, level page and sign-in load on first visit
 * (T-719), so the rich-text editor, the code panel and the admin tools stay
 * out of the first download.
 */
const AdminPage = lazy(() =>
  import("./admin/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const JsOperatorsPage = lazy(() =>
  import("./knowledge/KnowledgePage").then((m) => ({
    default: m.JsOperatorsPage,
  })),
);
const PatternCatalogPage = lazy(() =>
  import("./pages/PatternCatalogPage").then((m) => ({
    default: m.PatternCatalogPage,
  })),
);
const KnowledgePage = lazy(() =>
  import("./knowledge/KnowledgePage").then((m) => ({
    default: m.KnowledgePage,
  })),
);
const TruthTablesPage = lazy(() =>
  import("./knowledge/KnowledgePage").then((m) => ({
    default: m.TruthTablesPage,
  })),
);
const LessonPage = lazy(() =>
  import("./lesson/LessonPage").then((m) => ({ default: m.LessonPage })),
);
const LevelTestPage = lazy(() =>
  import("./leveltest/LevelTestPage").then((m) => ({
    default: m.LevelTestPage,
  })),
);
const PatternPage = lazy(() =>
  import("./pattern/PatternPage").then((m) => ({ default: m.PatternPage })),
);
const DesignPage = lazy(() =>
  import("./design/DesignPage").then((m) => ({ default: m.DesignPage })),
);
const NoteEditorPage = lazy(() =>
  import("./notes/NoteEditorPage").then((m) => ({ default: m.NoteEditorPage })),
);
const NotesPage = lazy(() =>
  import("./notes/NotesPage").then((m) => ({ default: m.NotesPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })),
);
const UiKitPage = lazy(() =>
  import("./pages/UiKitPage").then((m) => ({ default: m.UiKitPage })),
);
const SolvePage = lazy(() =>
  import("./solve/SolvePage").then((m) => ({ default: m.SolvePage })),
);

export function AppRoutes() {
  const waking = useServerWaking();
  const { state, signOut } = useAuth();
  const { levels, hintQuota, profile } = useGame();
  const stats = {
    streakDays: streakDays(profile),
    totalXp: totalXp(levels),
    hintsLeft: hintsLeft(hintQuota),
  };
  let account: HeaderAccount | undefined;
  if (state.status === "signed-in") {
    account = {
      name: state.user.displayName,
      onSignOut: signOut,
      isAdmin: state.user.permissions.some((p) => p.startsWith("admin.")),
      isDemo: state.user.roles.includes("DEMO"),
      hasNotes: state.user.permissions.includes("notes.manage"),
    };
  }

  return (
    <>
      <AppHeader stats={stats} account={account} />
      <WakingServer visible={waking} />
      <main>
        <Suspense fallback={<LoadingState />}>
          <Routes>
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/auth/callback" element={<AuthCallbackPage />} />
            <Route path="/ui-kit" element={<UiKitPage />} />
            <Route
              path="/pattern-catalog"
              element={
                <RequireAuth>
                  <PatternCatalogPage />
                </RequireAuth>
              }
            />
            <Route
              path="/knowledge"
              element={
                <RequireAuth>
                  <KnowledgePage />
                </RequireAuth>
              }
            />
            <Route
              path="/knowledge/discrete-math/truth-tables"
              element={
                <RequireAuth>
                  <TruthTablesPage />
                </RequireAuth>
              }
            />
            <Route
              path="/knowledge/js/operators"
              element={
                <RequireAuth>
                  <JsOperatorsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/notes"
              element={
                <RequireAuth>
                  <NotesPage />
                </RequireAuth>
              }
            />
            <Route
              path="/notes/:id"
              element={
                <RequireAuth>
                  <NoteEditorPage />
                </RequireAuth>
              }
            />
            <Route
              path="/"
              element={
                <RequireAuth>
                  <HomePage />
                </RequireAuth>
              }
            />
            <Route
              path="/levels/:number"
              element={
                <RequireAuth>
                  <LevelPage />
                </RequireAuth>
              }
            />
            <Route
              path="/levels/:number/lesson"
              element={
                <RequireAuth>
                  <LessonPage />
                </RequireAuth>
              }
            />
            <Route
              path="/problems/:id"
              element={
                <RequireAuth>
                  <SolvePage />
                </RequireAuth>
              }
            />
            <Route
              path="/patterns/:id"
              element={
                <RequireAuth>
                  <PatternPage />
                </RequireAuth>
              }
            />
            <Route
              path="/designs/:id"
              element={
                <RequireAuth>
                  <DesignPage />
                </RequireAuth>
              }
            />
            <Route
              path="/profile"
              element={
                <RequireAuth>
                  <ProfilePage />
                </RequireAuth>
              }
            />
            <Route
              path="/tests/:id"
              element={
                <RequireAuth>
                  <LevelTestPage />
                </RequireAuth>
              }
            />
            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <AdminPage />
                </RequireAuth>
              }
            />
            <Route path="/vip" element={<VipPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <AppFooter />
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <GameProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </GameProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
