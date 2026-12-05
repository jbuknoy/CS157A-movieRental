import React from "react";

// Navigation bar shown on every page. When a user is signed in it shows
// their name and role with a Log out button.
export default function NavBar({ user, onLogout }) {
  return (
    <nav className="bg-slate-900 text-white shadow">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <span className="text-lg font-semibold tracking-wide">
          Movie Rental Service
        </span>

        {user && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300">
              {user.name}
              <span className="ml-2 rounded bg-slate-700 px-2 py-0.5 text-xs font-medium text-white">
                {user.role}
              </span>
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="rounded px-3 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
