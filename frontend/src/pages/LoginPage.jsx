import React, { useState } from "react";
import {
  PLACEHOLDER_LOGINS,
  PLACEHOLDER_PASSWORD,
  login,
} from "../api/auth.js";

const inputClass =
  "mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none";

// Login form for Members and Staff. onLogin receives the signed-in user.
export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError(null);

    const nextErrors = {};
    if (!email.trim()) nextErrors.email = "Enter your email.";
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      onLogin(await login(email, password));
    } catch (err) {
      setServerError(err.message || "Could not sign in");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-12">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-slate-900">Sign in</h1>

        <div className="mt-4">
          <label htmlFor="login-email" className="block text-sm text-slate-700">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>

        <div className="mt-4">
          <label
            htmlFor="login-password"
            className="block text-sm text-slate-700"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-red-600">{errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>

        {serverError && (
          <p className="mt-4 text-sm text-red-600">{serverError}</p>
        )}
      </form>

      <div className="mt-6 rounded border border-dashed border-slate-300 p-4 text-xs text-slate-500">
        <p className="font-medium text-slate-600">
          Placeholder accounts (remove when the backend is connected)
        </p>
        <ul className="mt-2 space-y-1">
          {PLACEHOLDER_LOGINS.map((account) => (
            <li key={account.email}>
              {account.role}: {account.email}
            </li>
          ))}
        </ul>
        <p className="mt-2">Password for both: {PLACEHOLDER_PASSWORD}</p>
      </div>
    </main>
  );
}
