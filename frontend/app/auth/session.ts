/**
 * Owner session lifecycle management and protected-route state.
 *
 * Rules:
 * 1. Session state is determined strictly by the Spring Boot server cookie via GET /api/v1/auth/session.
 * 2. Route guards and client session state are UX conveniences only; access control is authoritative on Spring.
 * 3. Credentials and tokens are NEVER stored in localStorage or sessionStorage.
 * 4. In SSR mode, always renders a safe neutral shell without sending session cookies or fetching owner data.
 */

import { useEffect, useState } from "react";
import { apiRequest } from "../api/client.ts";
import { clearCsrfToken, getCsrfToken } from "./csrf.ts";
import { ownerLogin, ownerLogout } from "../api/owner.ts";

export interface SessionUser {
  authenticated: true;
  email: string;
  roles: string[];
}

export interface SessionState {
  status: "loading" | "authenticated" | "unauthenticated";
  user: SessionUser | null;
  error: string | null;
}

/**
 * Query the backend for the current session details.
 * Returns the SessionUser if valid, or null if unauthenticated (401).
 */
export async function checkSession(
  signal?: AbortSignal,
): Promise<SessionUser | null> {
  try {
    const session = await apiRequest<SessionUser>("/api/v1/auth/session", {
      method: "GET",
      credentials: "include",
      headers: {
        "Cache-Control": "no-store",
      },
      signal,
    });
    return session;
  } catch (_err) {
    clearCsrfToken();
    return null;
  }
}

/**
 * Perform login using email and password, establishing a server session cookie.
 */
export async function login(
  credentials: { email: string; password: string },
  signal?: AbortSignal,
): Promise<SessionUser> {
  // Clear any existing stale CSRF token before login
  clearCsrfToken();

  // Perform form-urlencoded login with fresh CSRF token
  await ownerLogin(credentials, signal);

  // Retrieve fresh session details
  const session = await checkSession(signal);
  if (!session) {
    throw new Error("Login failed to establish an active session.");
  }

  // Pre-fetch fresh post-login CSRF token
  await getCsrfToken(true, signal);

  return session;
}

/**
 * Terminate owner session on the server and clear memory tokens.
 */
export async function logout(signal?: AbortSignal): Promise<void> {
  try {
    await ownerLogout(signal);
  } finally {
    clearCsrfToken();
  }
}

/**
 * React hook for client-side owner session management.
 * In SSR mode, returns initial loading state to render a neutral shell.
 */
export function useSession(): {
  session: SessionState;
  refreshSession: () => Promise<void>;
  login: (
    credentials: { email: string; password: string },
  ) => Promise<SessionUser>;
  logout: () => Promise<void>;
} {
  const [session, setSession] = useState<SessionState>({
    status: "loading",
    user: null,
    error: null,
  });

  const refreshSession = async () => {
    try {
      const user = await checkSession();
      if (user) {
        setSession({ status: "authenticated", user, error: null });
      } else {
        setSession({ status: "unauthenticated", user: null, error: null });
      }
    } catch (err: unknown) {
      const message = err instanceof Error
        ? err.message
        : "Failed to verify session";
      setSession({ status: "unauthenticated", user: null, error: message });
    }
  };

  useEffect(() => {
    // Only verify session in the browser after client hydration
    if (typeof window !== "undefined") {
      refreshSession();
    }
  }, []);

  const handleLogin = async (
    credentials: { email: string; password: string },
  ) => {
    setSession((prev) => ({ ...prev, status: "loading", error: null }));
    try {
      const user = await login(credentials);
      setSession({ status: "authenticated", user, error: null });
      return user;
    } catch (err: unknown) {
      const message = err instanceof Error
        ? err.message
        : "Authentication failed";
      setSession({ status: "unauthenticated", user: null, error: message });
      throw err;
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      setSession({ status: "unauthenticated", user: null, error: null });
    }
  };

  return {
    session,
    refreshSession,
    login: handleLogin,
    logout: handleLogout,
  };
}
