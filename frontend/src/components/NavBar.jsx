import React from "react";

export default function NavBar({ user, onLogout, busy }) {
  return <nav className="border-b border-slate-200 bg-white" aria-label="Main navigation">
    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-4">
      <span className="text-xl tracking-tight">Movie Rental</span>
      {user && <div className="flex items-center gap-4 text-sm">
        <span>{user.first_name}<span className="ml-3 text-xs text-slate-500">{user.role === "staff" ? "Staff" : "Member"}</span></span>
        <button className="btn-secondary" onClick={onLogout} disabled={busy}>Sign Out</button>
      </div>}
    </div>
  </nav>;
}
