import React, { useState } from "react";
import { createMember } from "../api/members.js";
import { MIN_PASSWORD_LENGTH, validateMember } from "../utils/validateMember.js";

const EMPTY_FORM = { firstName: "", lastName: "", email: "", password: "" };

const inputClass =
  "mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none";

// Staff form for creating a new member account.
export default function AddMember() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [created, setCreated] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError(null);
    setCreated(null);

    const result = validateMember(form);
    setErrors(result.errors);
    if (!result.value) return;

    setSubmitting(true);
    try {
      const member = await createMember(result.value);
      setCreated(member);
      setForm(EMPTY_FORM);
    } catch (err) {
      setServerError(err.message || "Could not create the member");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-slate-900">Add a member</h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="member-first" className="block text-sm text-slate-700">
            First name
          </label>
          <input
            id="member-first"
            type="text"
            value={form.firstName}
            onChange={update("firstName")}
            className={inputClass}
          />
          {errors.firstName && (
            <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
          )}
        </div>
        <div>
          <label htmlFor="member-last" className="block text-sm text-slate-700">
            Last name
          </label>
          <input
            id="member-last"
            type="text"
            value={form.lastName}
            onChange={update("lastName")}
            className={inputClass}
          />
          {errors.lastName && (
            <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="member-email" className="block text-sm text-slate-700">
          Email
        </label>
        <input
          id="member-email"
          type="email"
          value={form.email}
          onChange={update("email")}
          className={inputClass}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600">{errors.email}</p>
        )}
      </div>

      <div className="mt-4">
        <label htmlFor="member-password" className="block text-sm text-slate-700">
          Temporary password (at least {MIN_PASSWORD_LENGTH} characters)
        </label>
        <input
          id="member-password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          className={inputClass}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-red-600">{errors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {submitting ? "Creating..." : "Create member"}
      </button>

      {created && (
        <p className="mt-4 text-sm text-green-700">
          Created member {created.firstName} {created.lastName} (ID{" "}
          {created.memberId}).
        </p>
      )}
      {serverError && (
        <p className="mt-4 text-sm text-red-600">{serverError}</p>
      )}
    </form>
  );
}
