import React, { useState } from "react";
import { login, type SessionUser } from "../auth/session.ts";
import { ApiError } from "../api/errors.ts";

export interface SignInFormProps {
  onSuccess?: (user: SessionUser) => void;
  redirectTo?: string;
}

export function SignInForm(
  { onSuccess, redirectTo = "/admin" }: SignInFormProps,
) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const user = await login({ email, password });
      setPassword(""); // Clear password from React state immediately upon completion
      if (onSuccess) {
        onSuccess(user);
      } else if (typeof globalThis.window !== "undefined") {
        globalThis.location.href = redirectTo;
      }
    } catch (err: unknown) {
      setPassword(""); // Clear sensitive password on error as well
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setErrorMessage("Invalid email or password.");
        } else if (err.status === 403) {
          setErrorMessage(
            "Security token verification failed. Please reload the page.",
          );
        } else {
          setErrorMessage(err.message || "Sign-in failed. Please try again.");
        }
      } else if (err instanceof Error) {
        setErrorMessage(err.message || "An unexpected error occurred.");
      } else {
        setErrorMessage(
          "Unable to sign in. Please check your network connection.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-card">
      <h2 className="login-title">Owner Sign In</h2>
      <p className="login-subtitle">
        Enter your administrative credentials to access the portfolio content
        manager.
      </p>

      {errorMessage && (
        <div className="login-error-alert" role="alert" aria-live="assertive">
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="login-form" noValidate={false}>
        <div className="form-group">
          <label htmlFor="owner-email" className="form-label">
            Email Address
          </label>
          <input
            id="owner-email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-input"
            placeholder="owner@kushwaha.dev"
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="owner-password" className="form-label">
            Password
          </label>
          <input
            id="owner-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="form-input"
            placeholder="••••••••••••"
            disabled={isSubmitting}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !email || !password}
          className="btn-primary login-btn"
        >
          {isSubmitting ? "Authenticating..." : "Sign In to Admin"}
        </button>
      </form>
    </div>
  );
}
