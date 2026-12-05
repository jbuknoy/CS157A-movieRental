import React, { useState } from "react";
import { api } from "../api/client.js";
import { AccountFields, ErrorMessage, Field, formData } from "../components/Forms.jsx";
import { useAction } from "../hooks.js";

export default function Auth({ onLogin }) {
  const [register, setRegister] = useState(false);
  const action = useAction();
  return <main className="mx-auto max-w-md px-6 py-12">
    <h1 className="mb-2 text-2xl font-semibold">{register ? "Create a member account" : "Welcome back"}</h1>
    <p className="mb-6 text-sm text-slate-500">Browse, rent and rate your next movie.</p>
    <form key={String(register)} className="panel space-y-4" onSubmit={(event) => {
      const data = formData(event);
      action.run(async () => onLogin((await api(`auth/${register ? "register" : "login"}/`, "POST", data)).user));
    }}>
      {register ? <AccountFields /> : <>
        <label className="block text-sm font-medium">Account type<select name="role" className="input mt-1"><option value="member">Member</option><option value="staff">Staff</option></select></label>
        <Field label="Email" name="email" type="email" required autoComplete="username" />
        <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      </>}
      <ErrorMessage message={action.error} />
      <button className="btn w-full" disabled={action.busy}>{action.busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
    </form>
    <button className="mt-4 text-sm underline" disabled={action.busy} onClick={() => setRegister(!register)}>{register ? "Already have an account? Sign in" : "New member? Create an account"}</button>
  </main>;
}
