import React from "react";

export function ErrorMessage({ message }) {
  return message ? <p role="alert" className="my-3 rounded bg-red-50 p-3 text-sm text-red-700">{message}</p> : null;
}

export function Field({ label, ...props }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<input className="input mt-1" {...props} /></label>;
}

export function AccountFields({ editing = false, account = {} }) {
  return <>
    <Field label="First Name" name="first_name" defaultValue={account.first_name} required maxLength={80} autoComplete="given-name" />
    <Field label="Last Name" name="last_name" defaultValue={account.last_name} required maxLength={80} autoComplete="family-name" />
    <Field label="Email" name="email" defaultValue={account.email} type="email" required maxLength={254} autoComplete="email" />
    <Field label={editing ? "New Password (leave blank to keep current)" : "Password (at least 10 characters)"} name="password" type="password" required={!editing} minLength={10} maxLength={128} autoComplete="new-password" />
  </>;
}

export function formData(event) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget));
}
