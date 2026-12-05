import React from "react";

export default function NavBar({ user, onLogout, busy }) {
  return <nav className="bg-slate-900 text-white shadow" aria-label="Main navigation">
    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-4">
      <span className="text-lg font-semibold tracking-wide">Movie Rental Service</span>
      {user && <div className="flex items-center gap-4 text-sm">
        <span>{user.first_name}<span className="ml-2 rounded bg-slate-700 px-2 py-0.5 text-xs font-medium text-white">{user.role === "staff" ? "Staff" : "Member"}</span></span>
        <button className="rounded bg-white px-3 py-1.5 font-medium text-slate-900 disabled:opacity-50" onClick={onLogout} disabled={busy}>Sign out</button>
      </div>}
    </div>
  </nav>;
}
