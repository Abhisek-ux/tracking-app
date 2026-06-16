"use client";

import { LockKeyhole, MailPlus, UserPlus } from "lucide-react";
import { FormEvent, useState } from "react";

type AuthMode = "sign-in" | "sign-up" | "reset";

type AuthPanelProps = {
  authError: string | null;
  onSignIn: (email: string, password: string) => Promise<boolean>;
  onSignUp: (email: string, password: string) => Promise<boolean>;
  onResetPassword: (email: string) => Promise<boolean>;
};

const modeContent = {
  "sign-in": {
    title: "LogiTrack login",
    description: "Sign in with a Firebase Email/Password account to access dispatcher tools.",
    submitLabel: "Sign in",
    submittingLabel: "Signing in..."
  },
  "sign-up": {
    title: "Create account",
    description: "Register a new dispatcher account with Firebase Email/Password authentication.",
    submitLabel: "Create account",
    submittingLabel: "Creating account..."
  },
  reset: {
    title: "Reset password",
    description: "Enter your account email and Firebase will send a password reset link.",
    submitLabel: "Send reset link",
    submittingLabel: "Sending link..."
  }
};

export default function AuthPanel({
  authError,
  onSignIn,
  onSignUp,
  onResetPassword
}: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const content = modeContent[mode];

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setIsSubmitting(true);

    if (mode === "sign-up") {
      const wasCreated = await onSignUp(email, password);
      if (wasCreated) {
        setMessage("Account created. You are signed in now.");
      }
    } else if (mode === "reset") {
      const wasSent = await onResetPassword(email);
      if (wasSent) {
        setMessage("Password reset email sent. Check your inbox.");
      }
    } else {
      await onSignIn(email, password);
    }

    setIsSubmitting(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-panel"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-md bg-harbor text-white">
          {mode === "sign-up" ? (
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          ) : mode === "reset" ? (
            <MailPlus className="h-5 w-5" aria-hidden="true" />
          ) : (
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <h1 className="mt-5 text-3xl font-bold text-ink">{content.title}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {content.description}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-md bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode("sign-in")}
            className={`h-9 rounded px-3 text-sm font-semibold transition ${
              mode === "sign-in"
                ? "bg-white text-ink shadow-sm"
                : "text-slate-600 hover:text-ink"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchMode("sign-up")}
            className={`h-9 rounded px-3 text-sm font-semibold transition ${
              mode === "sign-up"
                ? "bg-white text-ink shadow-sm"
                : "text-slate-600 hover:text-ink"
            }`}
          >
            New user
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm"
            />
          </label>

          {mode !== "reset" ? (
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
                className="mt-1 h-11 w-full rounded-md border border-slate-300 px-3 text-sm"
              />
            </label>
          ) : null}
        </div>

        {message ? (
          <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {message}
          </p>
        ) : null}

        {authError ? (
          <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {authError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 h-11 w-full rounded-md bg-harbor text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? content.submittingLabel : content.submitLabel}
        </button>

        <div className="mt-4 flex justify-center">
          {mode === "reset" ? (
            <button
              type="button"
              onClick={() => switchMode("sign-in")}
              className="text-sm font-semibold text-harbor transition hover:text-teal-800"
            >
              Back to sign in
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("reset")}
              className="text-sm font-semibold text-harbor transition hover:text-teal-800"
            >
              Forgot password?
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
