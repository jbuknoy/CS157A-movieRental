import React from "react";

// Basic navigation bar shared by the Member and Staff landing pages.
// The role switcher is temporary until the login system is implemented.
export default function NavBar({ role, onRoleChange }) {
  const roles = ["Member", "Staff"];

  return (
    <nav className="bg-slate-900 text-white shadow">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <span className="text-lg font-semibold tracking-wide">
          Movie Rental Service
        </span>

        <ul className="flex items-center gap-2">
          {roles.map((r) => (
            <li key={r}>
              <button
                type="button"
                onClick={() => onRoleChange(r)}
                className={
                  "rounded px-3 py-1.5 text-sm font-medium transition-colors " +
                  (role === r
                    ? "bg-white text-slate-900"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white")
                }
              >
                {r}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
