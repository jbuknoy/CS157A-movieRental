import React from "react";

// A simple row of tabs. `tabs` is a list of tab names; `active` is the
// selected name; onChange receives the name that was clicked.
export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="mb-6 flex gap-2 border-b border-slate-200">
      {tabs.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => onChange(name)}
          aria-pressed={active === name}
          className={
            "-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors " +
            (active === name
              ? "border-slate-900 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-800")
          }
        >
          {name}
        </button>
      ))}
    </div>
  );
}
