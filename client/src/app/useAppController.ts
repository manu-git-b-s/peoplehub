import { useEffect, useState } from "react";
import { api, setAccessToken } from "../shared/api/client";
import type { User } from "../shared/types";
import {
  DEFAULT_PRIMARY_COLOR,
  getAccentTextColor,
  getContrastColor,
  isHexColor,
} from "../features/settings/theme";

export function useAppController() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState("Dashboard");
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("peoplehub.theme.mode") === "dark";
    } catch {
      return false;
    }
  });
  const [primaryColor, setPrimaryColor] = useState(() => {
    try {
      const savedColor = localStorage.getItem("peoplehub.theme.primary");
      return isHexColor(savedColor) ? savedColor : DEFAULT_PRIMARY_COLOR;
    } catch {
      return DEFAULT_PRIMARY_COLOR;
    }
  });
  const [authNotice, setAuthNotice] = useState("");
  const [themeError, setThemeError] = useState("");
  const [tourOpen, setTourOpen] = useState(false);
  const [tourError, setTourError] = useState("");

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
    document.documentElement.style.setProperty("--primary", primaryColor);
    document.documentElement.style.setProperty(
      "--primary-contrast",
      getContrastColor(primaryColor),
    );
    document.documentElement.style.setProperty(
      "--primary-text",
      getAccentTextColor(primaryColor),
    );
    try {
      localStorage.setItem("peoplehub.theme.mode", dark ? "dark" : "light");
      localStorage.setItem("peoplehub.theme.primary", primaryColor);
      setThemeError("");
    } catch {
      setThemeError("Theme changes will not be saved in this browser.");
    }
  }, [dark, primaryColor]);

  useEffect(() => {
    if (!user) {
      setTourOpen(false);
      return;
    }
    let active = true;
    setTourError("");
    api<{ completed: boolean }>("/api/v1/onboarding/tour")
      .then((response) => {
        if (active) setTourOpen(!response.data.completed);
      })
      .catch((err) => {
        if (active) {
          setTourError(
            err instanceof Error
              ? err.message
              : "Could not load onboarding tour status.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  function signIn(nextUser: User, token: string) {
    setAccessToken(token);
    setAuthNotice("");
    setUser(nextUser);
  }

  async function signOut() {
    try {
      await api("/api/v1/auth/logout", { method: "POST" });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "The server could not end the session.";
      setAuthNotice(
        `Signed out locally, but server sign-out failed: ${message}`,
      );
    } finally {
      setAccessToken("");
      setUser(null);
    }
  }

  async function completeTour() {
    await api("/api/v1/onboarding/tour/complete", { method: "POST" });
    setTourOpen(false);
    setTourError("");
  }

  return {
    user,
    page,
    dark,
    primaryColor,
    authNotice,
    themeError,
    tourOpen,
    tourError,
    setPage,
    toggleDark: () => setDark((value) => !value),
    setPrimaryColor,
    signIn,
    signOut,
    skipTour: () => setTourOpen(false),
    completeTour,
  };
}
